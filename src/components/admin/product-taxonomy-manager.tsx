"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";

type Category = { id: string; name: string; slug: string; _count: { products: number } };
type Tag = { id: string; name: string; slug: string };

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductTaxonomyManager({
  categories,
  tags,
}: {
  categories: Category[];
  tags: Tag[];
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"category" | "tag" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function removeCategory(category: Category) {
    setBusyId(category.id);
    setError(null);
    const message = await sendJson(`/api/products/categories/${category.id}`, "DELETE");
    setBusyId(null);

    if (message) {
      // The API answers 409 with a message naming the cause; showing it
      // verbatim tells the operator what to do next.
      setError(message);
      return;
    }
    router.refresh();
  }

  return (
    <section aria-labelledby="taxonomy-heading" className="mb-10">
      <h2 id="taxonomy-heading" className="sr-only">
        Shop categories and tags
      </h2>

      {error && <ErrorNotice className="mb-4" title="Could not delete" description={error} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-ink">
              Categories <span className="text-ink-muted">{categories.length}</span>
            </h3>
            <Button variant="secondary" size="sm" onClick={() => setDialog("category")}>
              <Plus aria-hidden className="size-4" />
              New
            </Button>
          </div>

          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className={cn(
                  "flex items-center gap-1 rounded-lg border border-line bg-surface py-1.5 pr-1.5 pl-3",
                  busyId === category.id && "opacity-60",
                )}
              >
                <span className="text-sm text-ink">{category.name}</span>
                <span className="text-xs text-ink-muted tabular">{category._count.products}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${category.name}`}
                  onClick={() => removeCategory(category)}
                  className="text-danger hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 aria-hidden className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-ink">
              Tags <span className="text-ink-muted">{tags.length}</span>
            </h3>
            <Button variant="secondary" size="sm" onClick={() => setDialog("tag")}>
              <Plus aria-hidden className="size-4" />
              New
            </Button>
          </div>

          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li
                key={tag.id}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-soft"
              >
                {tag.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <TaxonomyDialog
        key={dialog ?? "closed"}
        kind={dialog}
        onClose={() => setDialog(null)}
      />
    </section>
  );
}

function TaxonomyDialog({
  kind,
  onClose,
}: {
  kind: "category" | "tag" | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!kind) return;

    setError(null);
    setIsSubmitting(true);

    const message = await sendJson(
      kind === "category" ? "/api/products/categories" : "/api/products/tags",
      "POST",
      { name: name.trim(), slug: slugify(name) },
    );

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
      open={kind !== null}
      onClose={onClose}
      title={kind === "tag" ? "New tag" : "New category"}
      description="The slug is derived from the name and used in shop filter URLs."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="taxonomy-name" label="Name" hint={name ? `Slug: ${slugify(name)}` : undefined} required>
          <Input
            id="taxonomy-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        {error && <ErrorNotice title="Could not save" description={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Add
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
