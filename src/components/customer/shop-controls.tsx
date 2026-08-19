"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { PRODUCT_SORTS, PRODUCT_SORT_LABELS } from "@/lib/validation/product";
import { shopHref } from "@/lib/query";

function currentParams(searchParams: URLSearchParams) {
  return Object.fromEntries(searchParams.entries());
}

/**
 * The two controls that cannot be plain links, since their value comes from
 * user input rather than a fixed destination. Everything else on the shop page
 * is a <Link>.
 */
export function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("sort") ?? "latest";

  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      <span className="sr-only sm:not-sr-only">Sort by</span>
      <select
        value={active}
        onChange={(event) =>
          // Sorting resets to page 1: page 2 of the old order is meaningless.
          router.push(shopHref(currentParams(searchParams), { sort: event.target.value, page: null }))
        }
        className="rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
      >
        {PRODUCT_SORTS.map((sort) => (
          <option key={sort} value={sort}>
            {PRODUCT_SORT_LABELS[sort]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ProductSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [term, setTerm] = useState(searchParams.get("q") ?? "");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    router.push(shopHref(currentParams(searchParams), { q: term.trim() || null, page: null }));
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <input
        id="product-search"
        type="search"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Search"
        className="w-full rounded-md border border-line-strong bg-surface py-2.5 pr-10 pl-3 text-sm text-ink placeholder:text-ink-muted/70"
      />
      <button
        type="submit"
        aria-label="Search products"
        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ink-muted transition-colors hover:text-ink"
      >
        <Search aria-hidden className="size-4" />
      </button>
    </form>
  );
}
