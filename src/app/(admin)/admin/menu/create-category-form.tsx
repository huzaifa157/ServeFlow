"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function CreateCategoryForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/menu/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, sortOrder: Number(sortOrder) }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error?.message ?? "Failed to create category");
      return;
    }

    setName("");
    setSortOrder("0");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="category-name" className="block text-sm font-medium">
          New category name
        </label>
        <input
          id="category-name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 rounded border border-zinc-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="category-sort" className="block text-sm font-medium">
          Sort order
        </label>
        <input
          id="category-sort"
          type="number"
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value)}
          className="mt-1 w-24 rounded border border-zinc-300 px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        Add
      </button>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </form>
  );
}
