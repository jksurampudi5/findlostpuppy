/**
 * Canonical base URL resolver for the application
 * Supports localhost, Capacitor mobile, and subpath deployments (e.g. GitHub Pages)
 */
export function getAppBaseUrl(): string {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${cleanBase}`;
  }
  return `https://findlostpuppy.org${cleanBase}`;
}
