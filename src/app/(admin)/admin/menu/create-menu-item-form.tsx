"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@/generated/prisma/client";

export function CreateMenuItemForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [name, setName] = useState("");
  const [priceRupees, setPriceRupees] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/menu/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId,
        name,
        priceCents: Math.round(Number(priceRupees) * 100),
        description: description || undefined,
      }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error?.message ?? "Failed to create menu item");
      return;
    }

    setName("");
    setPriceRupees("");
    setDescription("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="item-category" className="block text-sm font-medium">
          Category
        </label>
        <select
          id="item-category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="mt-1 rounded border border-zinc-300 px-3 py-2"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="item-name" className="block text-sm font-medium">
          Name
        </label>
        <input
          id="item-name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 rounded border border-zinc-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="item-price" className="block text-sm font-medium">
          Price (Rs.)
        </label>
        <input
          id="item-price"
          type="number"
          step="0.01"
          required
          value={priceRupees}
          onChange={(event) => setPriceRupees(event.target.value)}
          className="mt-1 w-28 rounded border border-zinc-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="item-description" className="block text-sm font-medium">
          Description
        </label>
        <input
          id="item-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="mt-1 rounded border border-zinc-300 px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting || !categoryId}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        Add
      </button>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </form>
  );
}
