/**
 * Money is stored as integer cents everywhere (priceCents, priceDeltaCents,
 * subtotalCents...). Convert at the display edge only - never round-trip
 * through floats, where repeated arithmetic drifts.
 */
export function formatPrice(cents: number): string {
  return `Rs. ${(cents / 100).toFixed(2)}`;
}

/** Signed variant for option price deltas, e.g. "+Rs. 50.00" / "Free". */
export function formatPriceDelta(cents: number): string {
  if (cents === 0) return "Free";
  const sign = cents > 0 ? "+" : "-";
  return `${sign}Rs. ${(Math.abs(cents) / 100).toFixed(2)}`;
}
