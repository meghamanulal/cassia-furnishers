/**
 * Validates callback URLs to prevent open-redirect attacks.
 * Only allows same-origin relative paths.
 */
export function sanitizeCallbackUrl(
  callbackUrl: string | undefined | null,
  baseUrl: string
): string {
  const fallback = "/";

  if (!callbackUrl || typeof callbackUrl !== "string") {
    return fallback;
  }

  const trimmed = callbackUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  try {
    const resolved = new URL(trimmed, baseUrl);
    const base = new URL(baseUrl);

    if (resolved.origin !== base.origin) {
      return fallback;
    }

    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}
