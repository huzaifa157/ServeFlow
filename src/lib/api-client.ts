/**
 * Sends JSON to one of the app's route handlers and normalises the failure.
 *
 * Returns `null` on success or a human-readable message on failure, so callers
 * read as `const error = await sendJson(...); if (error) return setError(error)`.
 *
 * The routes all answer with `{ error: { message, issues? } }`, but a crash or
 * a proxy can return HTML instead - hence the guarded parse rather than a bare
 * `response.json()`, which would throw and surface as an unhandled rejection.
 */
export async function sendJson(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<string | null> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.ok) return null;

  const parsed = await response.json().catch(() => null);
  return parsed?.error?.message ?? "Something went wrong. Please try again.";
}
