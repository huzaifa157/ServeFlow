/**
 * ⚠ PLACEHOLDER CONTACT DETAILS — REPLACE BEFORE LAUNCH.
 *
 * Every customer-facing mention of location, phone and email reads from this
 * one object, so swapping in the real details is a single edit here and
 * nothing else needs to change.
 *
 * The values are deliberately obvious dummies rather than a plausible-looking
 * street address: a realistic fake is the kind of thing that ships by accident
 * and sends people to the wrong door.
 */
export const CAFE = {
  addressLines: ["00 Street Name", "Area, City 00000"],
  phoneDisplay: "+00 000 000 0000",
  /** Digits only, for the tel: link. */
  phoneDial: "+000000000000",
  email: "hello@example.com",
  /** What gets searched when someone taps "Get directions". */
  mapsQuery: "00 Street Name, Area, City",
} as const;

export const CAFE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  CAFE.mapsQuery,
)}`;
