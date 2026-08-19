"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Package, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { ProductDialog, type ProductDraft } from "@/components/admin/product-dialog";
import { sendJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

type Product = ProductDraft & {
  isArchived: boolean;
  category: { id: string; name: string };
  tags: { id: string; name: string }[];
  effectivePriceCents: number;
};

type Option = { id: string; name: string };

function statusOf(product: Product): { label: string; tone: BadgeTone } {
  if (product.isArchived) return { label: "Archived", tone: "neutral" };
  if (product.status === "SOLD_OUT") return { label: "Sold out", tone: "danger" };
  if (product.salePriceCents !== null) return { label: "On sale", tone: "warn" };
  if (product.isNew) return { label: "New", tone: "info" };
  return { label: "Live", tone: "success" };
}

export function ProductManager({
  products,
  categories,
  tags,
}: {
  products: Product[];
  categories: Option[];
  tags: Option[];
}) {
  const router = useRouter();
  const [dialogFor, setDialogFor] = useState<ProductDraft | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patch(product: Product, body: Record<string, unknown>) {
    setBusyId(product.id);
    setError(null);
    const message = await sendJson(`/api/products/${product.id}`, "PATCH", body);
    setBusyId(null);

    if (message) {
      setError(message);
      return;
    }
    router.refresh();
  }

  return (
    <section aria-labelledby="products-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="products-heading" className="text-lg font-semibold text-ink">
          Products{" "}
          <span className="ml-1 text-sm font-normal text-ink-muted">{products.length}</span>
        </h2>
        <Button size="sm" onClick={() => setDialogFor("new")} disabled={categories.length === 0}>
          <Plus aria-hidden className="size-4" />
          New product
        </Button>
      </div>

      {error && <ErrorNotice className="mb-4" title="Action failed" description={error} />}

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          description={
            categories.length === 0
              ? "Add a category first — every product belongs to one."
              : "Add the first product and it appears in the shop straight away."
          }
          action={
            categories.length > 0 ? (
              <Button onClick={() => setDialogFor("new")}>Add a product</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="border-b border-line bg-canvas-sunk/60">
              <tr className="text-xs tracking-wide text-ink-muted uppercase">
                <th scope="col" className="px-4 py-3 font-medium">Product</th>
                <th scope="col" className="px-4 py-3 font-medium">Category</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const status = statusOf(product);
                return (
                  <tr
                    key={product.id}
                    className={cn(
                      "border-b border-line transition-colors last:border-0 hover:bg-surface-hover",
                      busyId === product.id && "opacity-60",
                    )}
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-ink">{product.name}</span>
                      <span className="block text-xs text-ink-muted">/{product.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{product.category.name}</td>
                    <td className="px-4 py-3 text-right tabular">
                      {product.salePriceCents !== null ? (
                        <>
                          <s className="text-ink-muted">{formatPrice(product.priceCents)}</s>{" "}
                          <span className="text-danger">
                            {formatPrice(product.salePriceCents)}
                          </span>
                        </>
                      ) : (
                        <span className="text-ink-soft">{formatPrice(product.priceCents)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <RowActions
                          product={product}
                          onEdit={setDialogFor}
                          onPatch={patch}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile: stacked rows rather than a squeezed table. */}
          <ul className="divide-y divide-line md:hidden">
            {products.map((product) => {
              const status = statusOf(product);
              return (
                <li
                  key={product.id}
                  className={cn("p-4", busyId === product.id && "opacity-60")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-ink-muted">{product.category.name}</p>
                    </div>
                    <span className="shrink-0 text-sm text-ink-soft tabular">
                      {formatPrice(product.effectivePriceCents)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <div className="flex gap-1">
                      <RowActions product={product} onEdit={setDialogFor} onPatch={patch} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <ProductDialog
        // Remount per target so the form resets between "edit A" and "edit B".
        key={dialogFor === "new" ? "new" : (dialogFor?.id ?? "closed")}
        open={dialogFor !== null}
        onClose={() => setDialogFor(null)}
        categories={categories}
        tags={tags}
        product={dialogFor && dialogFor !== "new" ? dialogFor : undefined}
      />
    </section>
  );
}

function RowActions({
  product,
  onEdit,
  onPatch,
}: {
  product: Product;
  onEdit: (draft: ProductDraft) => void;
  onPatch: (product: Product, body: Record<string, unknown>) => void;
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Edit ${product.name}`}
        onClick={() => onEdit(product)}
      >
        <Pencil aria-hidden className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        aria-label={
          product.status === "SOLD_OUT"
            ? `Mark ${product.name} in stock`
            : `Mark ${product.name} sold out`
        }
        disabled={product.isArchived}
        onClick={() => onPatch(product, { soldOut: product.status !== "SOLD_OUT" })}
      >
        <Package aria-hidden className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        aria-label={product.isArchived ? `Restore ${product.name}` : `Archive ${product.name}`}
        onClick={() => onPatch(product, { isArchived: !product.isArchived })}
      >
        {product.isArchived ? (
          <ArchiveRestore aria-hidden className="size-4" />
        ) : (
          <Archive aria-hidden className="size-4" />
        )}
      </Button>
    </>
  );
}
