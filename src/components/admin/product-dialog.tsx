"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";

export type ProductDraft = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string;
  priceCents: number;
  salePriceCents: number | null;
  imageUrl: string | null;
  isNew: boolean;
  status: "ACTIVE" | "SOLD_OUT";
  rating: number | null;
  tagIds: string[];
};

type Option = { id: string; name: string };

/** Lowercase, hyphenated, no punctuation - matches the schema's slug regex. */
function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const toRupees = (cents: number | null) => (cents === null ? "" : (cents / 100).toFixed(2));
const toCents = (rupees: string) => {
  const trimmed = rupees.trim();
  return trimmed === "" ? null : Math.round(Number(trimmed) * 100);
};

export function ProductDialog({
  open,
  onClose,
  categories,
  tags,
  product,
}: {
  open: boolean;
  onClose: () => void;
  categories: Option[];
  tags: Option[];
  product?: ProductDraft;
}) {
  const router = useRouter();
  const isEdit = product !== undefined;

  const [name, setName] = useState(product?.name ?? "");
  // Only auto-derived while creating: changing a live slug silently breaks any
  // link that already points at the product.
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(toRupees(product?.priceCents ?? null));
  const [salePrice, setSalePrice] = useState(toRupees(product?.salePriceCents ?? null));
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [isNew, setIsNew] = useState(product?.isNew ?? false);
  const [soldOut, setSoldOut] = useState(product?.status === "SOLD_OUT");
  const [rating, setRating] = useState(product?.rating ? String(product.rating) : "");
  const [tagIds, setTagIds] = useState<string[]>(product?.tagIds ?? []);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      categoryId,
      description: description.trim() || undefined,
      priceCents: toCents(price) ?? 0,
      // null clears an existing sale; undefined would leave it untouched.
      salePriceCents: toCents(salePrice),
      imageUrl: imageUrl.trim() || undefined,
      isNew,
      soldOut,
      rating: rating === "" ? null : Number(rating),
      tagIds,
    };

    const message = isEdit
      ? await sendJson(`/api/products/${product.id}`, "PATCH", payload)
      : await sendJson("/api/products", "POST", payload);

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
      title={isEdit ? "Edit product" : "New product"}
      description={isEdit ? product.name : "It appears in the shop straight away."}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="product-name" label="Name" required>
          <Input
            id="product-name"
            required
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (!slugTouched) setSlug(slugify(event.target.value));
            }}
          />
        </Field>

        <Field
          id="product-slug"
          label="Slug"
          hint="Lowercase letters, numbers and hyphens"
          required
        >
          <Input
            id="product-slug"
            required
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="product-category" label="Category" required>
            <Select
              id="product-category"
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

          <Field id="product-rating" label="Rating" hint="1–5, blank for unrated">
            <Select
              id="product-rating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            >
              <option value="">Unrated</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="product-price" label="Price (Rs.)" required>
            <Input
              id="product-price"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </Field>

          <Field id="product-sale" label="Sale price (Rs.)" hint="Blank for no sale">
            <Input
              id="product-sale"
              type="number"
              step="0.01"
              min="0.01"
              value={salePrice}
              onChange={(event) => setSalePrice(event.target.value)}
            />
          </Field>
        </div>

        <Field id="product-description" label="Description" hint="Optional">
          <Textarea
            id="product-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>

        <Field id="product-image" label="Image URL" hint="Optional. Square images work best.">
          <Input
            id="product-image"
            type="url"
            placeholder="https://…"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
          />
        </Field>

        <fieldset>
          <legend className="text-sm font-medium text-ink">Tags</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((tag) => {
              const checked = tagIds.includes(tag.id);
              return (
                <label
                  key={tag.id}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors",
                    checked
                      ? "border-accent-line bg-accent-soft text-ink"
                      : "border-line text-ink-muted hover:border-line-strong",
                  )}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() =>
                      setTagIds((current) =>
                        current.includes(tag.id)
                          ? current.filter((id) => id !== tag.id)
                          : [...current, tag.id],
                      )
                    }
                  />
                  {tag.name}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={isNew}
              onChange={(event) => setIsNew(event.target.checked)}
              className="size-4 accent-[var(--color-accent)]"
            />
            Flag as new
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={soldOut}
              onChange={(event) => setSoldOut(event.target.checked)}
              className="size-4 accent-[var(--color-accent)]"
            />
            Sold out
          </label>
        </div>

        {error && <ErrorNotice title="Could not save" description={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!categoryId}>
            {isEdit ? "Save changes" : "Add product"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
