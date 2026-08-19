/**
 * Cart model.
 *
 * Everything here is integer cents, and every figure is for DISPLAY ONLY. When
 * order placement lands, the server must recompute each line from the database
 * using the stored menuItemId and option ids - a client that can send its own
 * prices can send a total of zero. The snapshots below exist so the cart still
 * reads correctly if an item is renamed or repriced mid-session, not so they
 * can be trusted as money.
 */

export const CART_STORAGE_KEY = "serveflow.cart.v1";

export type CartOption = {
  id: string;
  name: string;
  priceDeltaCents: number;
};

export type CartLine = {
  /** Distinct per option/notes combination, so "Latte + oat" and plain "Latte" stay separate. */
  lineId: string;
  menuItemId: string;
  name: string;
  basePriceCents: number;
  options: CartOption[];
  quantity: number;
  notes?: string;
};

export function unitPriceCents(line: Pick<CartLine, "basePriceCents" | "options">): number {
  return line.options.reduce((total, option) => total + option.priceDeltaCents, line.basePriceCents);
}

export function lineTotalCents(line: CartLine): number {
  return unitPriceCents(line) * line.quantity;
}

export function cartSubtotalCents(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + lineTotalCents(line), 0);
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

/**
 * Identity for a line: same item, same options, same notes. Adding "Latte with
 * oat milk" twice should bump the quantity rather than create a second row,
 * but "Latte, no sugar" is genuinely a different line.
 */
export function makeLineId(
  menuItemId: string,
  optionIds: string[],
  notes: string | undefined,
): string {
  return [menuItemId, [...optionIds].sort().join("+"), (notes ?? "").trim().toLowerCase()]
    .filter(Boolean)
    .join("|");
}

/** Narrow unknown parsed JSON back to CartLine[], dropping anything malformed. */
export function parseStoredCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((entry): CartLine[] => {
    if (typeof entry !== "object" || entry === null) return [];
    const line = entry as Partial<CartLine>;

    if (
      typeof line.lineId !== "string" ||
      typeof line.menuItemId !== "string" ||
      typeof line.name !== "string" ||
      typeof line.basePriceCents !== "number" ||
      typeof line.quantity !== "number" ||
      line.quantity < 1 ||
      !Array.isArray(line.options)
    ) {
      return [];
    }

    const options = line.options.flatMap((option): CartOption[] =>
      option &&
      typeof option.id === "string" &&
      typeof option.name === "string" &&
      typeof option.priceDeltaCents === "number"
        ? [{ id: option.id, name: option.name, priceDeltaCents: option.priceDeltaCents }]
        : [],
    );

    return [
      {
        lineId: line.lineId,
        menuItemId: line.menuItemId,
        name: line.name,
        basePriceCents: line.basePriceCents,
        options,
        quantity: Math.min(Math.floor(line.quantity), 99),
        notes: typeof line.notes === "string" ? line.notes : undefined,
      },
    ];
  });
}
