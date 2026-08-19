import {
  CART_STORAGE_KEY,
  makeLineId,
  parseStoredCart,
  type CartLine,
  type CartOption,
} from "@/lib/cart";

/**
 * The cart lives outside React, in a tiny module-level store backed by
 * localStorage, and components read it through `useSyncExternalStore`.
 *
 * That is the point: localStorage IS an external system, and the alternative -
 * useState seeded from an effect - both trips React's "no synchronous setState
 * in an effect" rule and risks a hydration mismatch, because the server has no
 * storage to read. `getServerSnapshot` returns a frozen empty cart, so the
 * server and the first client paint always agree; hydration then swaps in the
 * stored value on subscribe.
 *
 * No provider needed - any component can read the same store.
 */
export type CartState = {
  lines: CartLine[];
  /** False until the stored cart has been read on the client. */
  hydrated: boolean;
};

const EMPTY_LINES: CartLine[] = [];
const SERVER_STATE: CartState = { lines: EMPTY_LINES, hydrated: false };

let state: CartState = SERVER_STATE;
let hydrationAttempted = false;

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist(lines: CartLine[]) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Storage full, or blocked in private mode. The in-memory cart still works.
  }
}

function commit(lines: CartLine[]) {
  state = { lines, hydrated: true };
  persist(lines);
  emit();
}

function hydrate() {
  if (hydrationAttempted) return;
  hydrationAttempted = true;

  let lines: CartLine[] = EMPTY_LINES;
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    if (stored) lines = parseStoredCart(JSON.parse(stored));
  } catch {
    // Corrupt JSON or storage unavailable - an empty cart is a fine outcome
    // and must not take the page down.
  }

  state = { lines, hydrated: true };
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // First subscription happens on the client only, which is exactly when it is
  // safe to touch localStorage.
  hydrate();
  return () => {
    listeners.delete(listener);
  };
}

// Both snapshots must be referentially stable between changes, or
// useSyncExternalStore re-renders forever.
export function getSnapshot(): CartState {
  return state;
}

export function getServerSnapshot(): CartState {
  return SERVER_STATE;
}

export function addLine(input: {
  menuItemId: string;
  name: string;
  basePriceCents: number;
  options: CartOption[];
  quantity: number;
  notes?: string;
}) {
  const lineId = makeLineId(
    input.menuItemId,
    input.options.map((option) => option.id),
    input.notes,
  );

  const existing = state.lines.find((line) => line.lineId === lineId);

  commit(
    existing
      ? state.lines.map((line) =>
          line.lineId === lineId
            ? { ...line, quantity: Math.min(line.quantity + input.quantity, 99) }
            : line,
        )
      : [
          ...state.lines,
          {
            lineId,
            menuItemId: input.menuItemId,
            name: input.name,
            basePriceCents: input.basePriceCents,
            options: input.options,
            quantity: input.quantity,
            notes: input.notes?.trim() || undefined,
          },
        ],
  );
}

export function setLineQuantity(lineId: string, quantity: number) {
  commit(
    quantity < 1
      ? state.lines.filter((line) => line.lineId !== lineId)
      : state.lines.map((line) =>
          line.lineId === lineId ? { ...line, quantity: Math.min(quantity, 99) } : line,
        ),
  );
}

export function removeLine(lineId: string) {
  commit(state.lines.filter((line) => line.lineId !== lineId));
}

export function clearCart() {
  commit([]);
}
