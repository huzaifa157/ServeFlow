"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";

export type ItemDraft = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  categoryId: string;
};

type Category = { id: string; name: string };

/**
 * One form in two modes. Create POSTs to /api/menu/items, edit PATCHes
 * /api/menu/items/[id] - both endpoints already existed and were unused.
 */
export function MenuItemDialog({
  open,
  onClose,
  categories,
  item,
}: {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  item?: ItemDraft;
}) {
  const router = useRouter();
  const isEdit = item !== undefined;

  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? "");
  const [name, setName] = useState(item?.name ?? "");
  // Prices are stored as integer cents; the operator types rupees.
  const [priceRupees, setPriceRupees] = useState(
    item ? (item.priceCents / 100).toFixed(2) : "",
  );
  const [description, setDescription] = useState(item?.description ?? "");
  const [imageUrl, setImageUrl] = useState(item?.imageUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      categoryId,
      name: name.trim(),
      priceCents: Math.round(Number(priceRupees) * 100),
      // The schemas mark these optional, which permits *missing*, not empty -
      // sending "" fails validation with a confusing message.
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    };

    const message = isEdit
      ? await sendJson(`/api/menu/items/${item.id}`, "PATCH", payload)
      : await sendJson("/api/menu/items", "POST", payload);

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
      title={isEdit ? "Edit item" : "New menu item"}
      description={isEdit ? item.name : "It appears on the customer menu straight away."}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="item-name" label="Name" required>
          <Input
            id="item-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="item-category" label="Category" required>
            <Select
              id="item-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="item-price" label="Price (Rs.)" required>
            <Input
              id="item-price"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={priceRupees}
              onChange={(event) => setPriceRupees(event.target.value)}
            />
          </Field>
        </div>

        <Field id="item-description" label="Description" hint="Optional">
          <Textarea
            id="item-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>

        <Field
          id="item-image"
          label="Image URL"
          hint="Optional. Shown as a round thumbnail on the menu; falls back to a monogram."
        >
          <Input
            id="item-image"
            type="url"
            placeholder="https://…"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
          />
        </Field>

        {error && <ErrorNotice title="Could not save" description={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!categoryId}>
            {isEdit ? "Save changes" : "Add item"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
