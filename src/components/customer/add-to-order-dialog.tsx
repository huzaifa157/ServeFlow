"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { useCart } from "@/components/customer/use-cart";
import { formatPrice, formatPriceDelta } from "@/lib/format";
import { cn } from "@/lib/cn";

export type MenuItemForOrder = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  options: { id: string; name: string; priceDeltaCents: number }[];
};

/**
 * MenuItemOption is a flat list on the schema - no groups, no required/optional
 * flag - so every option is an independent add-on and multi-select checkboxes
 * are the honest control. Radio groups would imply a mutual exclusivity the
 * data does not express.
 */
export function AddToOrderDialog({
  item,
  open,
  onClose,
}: {
  item: MenuItemForOrder | null;
  open: boolean;
  onClose: () => void;
}) {
  const { add } = useCart();
  const [selected, setSelected] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  if (!item) return null;

  const chosenOptions = item.options.filter((option) => selected.includes(option.id));
  const unitCents = chosenOptions.reduce(
    (total, option) => total + option.priceDeltaCents,
    item.priceCents,
  );

  function toggle(optionId: string) {
    setSelected((current) =>
      current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId],
    );
  }

  function handleAdd() {
    if (!item) return;
    add({
      menuItemId: item.id,
      name: item.name,
      basePriceCents: item.priceCents,
      options: chosenOptions,
      quantity,
      notes,
    });
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} title={item.name} description={item.description ?? undefined}>
      <div className="space-y-6">
        {item.options.length > 0 && (
          <fieldset>
            <legend className="text-sm font-medium text-ink">Add-ons</legend>
            <ul className="mt-3 space-y-2">
              {item.options.map((option) => {
                const isChecked = selected.includes(option.id);
                return (
                  <li key={option.id}>
                    <label
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 transition-colors",
                        isChecked
                          ? "border-accent-line bg-accent-soft"
                          : "border-line hover:border-line-strong",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggle(option.id)}
                          className="size-4 accent-[var(--color-accent)]"
                        />
                        <span className="text-sm text-ink">{option.name}</span>
                      </span>
                      <span className="text-sm text-ink-muted tabular">
                        {formatPriceDelta(option.priceDeltaCents)}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        <Field id="order-notes" label="Notes for the kitchen" hint="Optional">
          <Textarea
            id="order-notes"
            value={notes}
            maxLength={500}
            placeholder="No sugar, extra hot…"
            onChange={(event) => setNotes(event.target.value)}
          />
        </Field>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
          <div className="flex items-center gap-1 rounded-md border border-line-strong">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            >
              <Minus aria-hidden className="size-4" />
            </Button>
            <span aria-live="polite" className="w-8 text-center text-sm font-medium tabular">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Increase quantity"
              disabled={quantity >= 99}
              onClick={() => setQuantity((current) => Math.min(99, current + 1))}
            >
              <Plus aria-hidden className="size-4" />
            </Button>
          </div>

          <Button onClick={handleAdd}>
            Add · {formatPrice(unitCents * quantity)}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
