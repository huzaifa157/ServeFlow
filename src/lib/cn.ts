/**
 * Minimal class-name joiner. Deliberately not clsx/tailwind-merge - the
 * components here compose classes in a fixed order, so a filter+join is
 * everything that's needed.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
