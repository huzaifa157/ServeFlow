"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Eye, EyeOff, Pencil, Plus, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { MenuItemDialog, type ItemDraft } from "@/components/admin/menu-item-dialog";
import { sendJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

type Item = ItemDraft & {
  isAvailable: boolean;
  isArchived: boolean;
  category: { id: string; name: string };
};

type Category = { id: string; name: string };

function statusOf(item: Item): { label: string; tone: BadgeTone } {
  if (item.isArchived) return { label: "Archived", tone: "neutral" };
  if (!item.isAvailable) return { label: "Unavailable", tone: "warn" };
  return { label: "Available", tone: "success" };
}

export function MenuItemManager({
  items,
  categories,
}: {
  items: Item[];
  categories: Category[];
}) {
  const router = useRouter();
  const [dialogFor, setDialogFor] = useState<ItemDraft | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patch(item: Item, body: Record<string, unknown>) {
    setBusyId(item.id);
    setError(null);
    const message = await sendJson(`/api/menu/items/${item.id}`, "PATCH", body);
    setBusyId(null);

    if (message) {
      setError(message);
      return;
    }
    router.refresh();
  }

  return (
    <section aria-labelledby="items-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="items-heading" className="text-lg font-semibold text-ink">
          Menu items <span className="ml-1 text-sm font-normal text-ink-muted">{items.length}</span>
        </h2>
        <Button size="sm" onClick={() => setDialogFor("new")} disabled={categories.length === 0}>
          <Plus aria-hidden className="size-4" />
          New item
        </Button>
      </div>

      {error && <ErrorNotice className="mb-4" title="Action failed" description={error} />}

      {items.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No menu items yet"
          description={
            categories.length === 0
              ? "Add a category first — every item belongs to one."
              : "Add the first item and it appears on the customer menu straight away."
          }
          action={
            categories.length > 0 ? (
              <Button onClick={() => setDialogFor("new")}>Add an item</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          {/* Desktop: a real data table. */}
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="border-b border-line bg-canvas-sunk/60">
              <tr className="text-xs tracking-wide text-ink-muted uppercase">
                <th scope="col" className="px-4 py-3 font-medium">Item</th>
                <th scope="col" className="px-4 py-3 font-medium">Category</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const status = statusOf(item);
                return (
                  <tr
                    key={item.id}
                    className={cn(
                      "border-b border-line last:border-0 transition-colors hover:bg-surface-hover",
                      busyId === item.id && "opacity-60",
                    )}
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-ink">{item.name}</span>
                      {item.description && (
                        <span className="block max-w-xs truncate text-xs text-ink-muted">
                          {item.description}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{item.category.name}</td>
                    <td className="px-4 py-3 text-right text-ink-soft tabular">
                      {formatPrice(item.priceCents)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <RowActions item={item} onEdit={setDialogFor} onPatch={patch} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile: the same records as stacked rows, not a squeezed table. */}
          <ul className="divide-y divide-line md:hidden">
            {items.map((item) => {
              const status = statusOf(item);
              return (
                <li
                  key={item.id}
                  className={cn("p-4", busyId === item.id && "opacity-60")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{item.name}</p>
                      <p className="text-xs text-ink-muted">{item.category.name}</p>
                    </div>
                    <span className="shrink-0 text-sm text-ink-soft tabular">
                      {formatPrice(item.priceCents)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <div className="flex gap-1">
                      <RowActions item={item} onEdit={setDialogFor} onPatch={patch} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <MenuItemDialog
        open={dialogFor !== null}
        onClose={() => setDialogFor(null)}
        categories={categories}
        item={dialogFor && dialogFor !== "new" ? dialogFor : undefined}
        // Remount per target so the form state resets between "edit A" and
        // "edit B" instead of keeping A's values.
        key={dialogFor === "new" ? "new" : (dialogFor?.id ?? "closed")}
      />
    </section>
  );
}

function RowActions({
  item,
  onEdit,
  onPatch,
}: {
  item: Item;
  onEdit: (draft: ItemDraft) => void;
  onPatch: (item: Item, body: Record<string, unknown>) => void;
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Edit ${item.name}`}
        onClick={() => onEdit(item)}
      >
        <Pencil aria-hidden className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        aria-label={
          item.isAvailable ? `Mark ${item.name} unavailable` : `Mark ${item.name} available`
        }
        disabled={item.isArchived}
        onClick={() => onPatch(item, { isAvailable: !item.isAvailable })}
      >
        {item.isAvailable ? (
          <Eye aria-hidden className="size-4" />
        ) : (
          <EyeOff aria-hidden className="size-4" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        aria-label={item.isArchived ? `Restore ${item.name}` : `Archive ${item.name}`}
        onClick={() => onPatch(item, { isArchived: !item.isArchived })}
      >
        {item.isArchived ? (
          <ArchiveRestore aria-hidden className="size-4" />
        ) : (
          <Archive aria-hidden className="size-4" />
        )}
      </Button>
    </>
  );
}
