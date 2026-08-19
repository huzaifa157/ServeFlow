type QueryValue = string | number | undefined | null;

/**
 * Builds a `/shop?...` href by layering `patch` over the current params.
 *
 * A `null` in the patch removes the key - that is how "clear this filter"
 * works. Empty and undefined values are dropped too, so the URL never carries
 * `?q=&tag=`, and paging resets to 1 whenever a filter changes.
 */
export function shopHref(
  current: Record<string, string | undefined>,
  patch: Record<string, QueryValue> = {},
): string {
  const merged: Record<string, QueryValue> = { ...current, ...patch };
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(merged)) {
    if (value === null || value === undefined || value === "") continue;
    params.set(key, String(value));
  }

  const queryString = params.toString();
  return queryString ? `/shop?${queryString}` : "/shop";
}
