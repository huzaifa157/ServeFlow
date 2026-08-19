"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  addLine,
  clearCart,
  getServerSnapshot,
  getSnapshot,
  removeLine,
  setLineQuantity,
  subscribe,
} from "@/lib/cart-store";
import { cartItemCount, cartSubtotalCents } from "@/lib/cart";

/**
 * Reads the module-level cart store. There is no provider: the store lives
 * outside React, so every caller sees the same instance regardless of where it
 * sits in the tree - including the header, which is rendered in a different
 * route group from the pages that add to it.
 */
export function useCart() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const derived = useMemo(
    () => ({
      itemCount: cartItemCount(state.lines),
      subtotalCents: cartSubtotalCents(state.lines),
    }),
    [state.lines],
  );

  return {
    lines: state.lines,
    isReady: state.hydrated,
    ...derived,
    add: addLine,
    setQuantity: setLineQuantity,
    remove: removeLine,
    clear: clearCart,
  };
}
