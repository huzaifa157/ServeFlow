"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";

type Category = {
  id: string;
  name: string;
  sortOrder: number;
  _count: { menuItems: number };
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function remove(category: Category) {
    setBusyId(category.id);
    setError(null);
    const message = await sendJson(`/api/menu/categories/${category.id}`, "DELETE");
    setBusyId(null);

    if (message) {
      // The API answers 409 with "Category still has menu items - reassign or
      // archive them first". Surfacing that verbatim tells the operator what
      // to do; a generic "delete failed" would not.
      setError(message);
      return;
    }
    router.refresh();
  }

  return (
    <section aria-labelledby="categories-heading" className="mb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="categories-heading" className="text-lg font-semibold text-ink">
          Categories{" "}
          <span className="ml-1 text-sm font-normal text-ink-muted">{categories.length}</span>
        </h2>
        <Button variant="secondary" size="sm" onClick={() => setEditing("new")}>
          <Plus aria-hidden className="size-4" />
          New category
        </Button>
      </div>

      {error && <ErrorNotice className="mb-4" title="Could not delete" description={error} />}

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Menu items belong to a category, so start with one."
          action={<Button onClick={() => setEditing("new")}>Add a category</Button>}
        />
      ) : (
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <li
              key={category.id}
              className={cn(
                "flex items-center gap-1 rounded-lg border border-line bg-surface py-1.5 pr-1.5 pl-3",
                busyId === category.id && "opacity-60",
              )}
            >
              <span className="text-sm font-medium text-ink">{category.name}</span>
              <span className="text-xs text-ink-muted tabular">{category._count.menuItems}</span>

              <Button
                variant="ghost"
                size="sm"
                aria-label={`Rename ${category.name}`}
                onClick={() => setEditing(category)}
              >
                <Pencil aria-hidden className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${category.name}`}
                onClick={() => remove(category)}
                className="text-danger hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 aria-hidden className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <CategoryDialog
        key={editing === "new" ? "new" : (editing?.id ?? "closed")}
        open={editing !== null}
        onClose={() => setEditing(null)}
        category={editing && editing !== "new" ? editing : undefined}
      />
    </section>
  );
}

function CategoryDialog({
  open,
  onClose,
  category,
}: {
  open: boolean;
  onClose: () => void;
  category?: Category;
}) {
  const router = useRouter();
  const isEdit = category !== undefined;

  const [name, setName] = useState(category?.name ?? "");
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = { name: name.trim(), sortOrder: Number(sortOrder) };
    const message = isEdit
      ? await sendJson(`/api/menu/categories/${category.id}`, "PATCH", payload)
      : await sendJson("/api/menu/categories", "POST", payload);

    setIsSubmitting(false);

    if (message) {
      setError(message);
      return;
    }

    onClose();
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? "Rename category" : "New category"}
      description="Sort order controls where the section appears on the menu."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="category-name" label="Name" required>
          <Input
            id="category-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field id="category-sort" label="Sort order" hint="Lower numbers come first">
          <Input
            id="category-sort"
            type="number"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            className="w-32"
          />
        </Field>

        {error && <ErrorNotice title="Could not save" description={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Save changes" : "Add category"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
