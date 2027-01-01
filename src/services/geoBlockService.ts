/**
 * GeoBlockService — India-Only Access Control
 *
 * FindLostPuppy is exclusively designed for Indian users.
 * Strategy:
 *  1. Check sessionStorage cache to avoid repeated API calls.
 *  2. Race HTTPS providers (ipwho.is and freeipapi.com) in parallel with a
 *     tight timeout so slow networks never stall startup for 15 seconds.
 *  3. If both fail (network issue / VPN), fail open — never block a
 *     legitimate Indian user due to a transient network issue.
 */

const SESSION_KEY = 'flp_geo_check_v1';
const ALLOWED_COUNTRY_CODE = 'IN';
const TIMEOUT_MS = 3500;

export interface GeoCheckResult {
  allowed: boolean;
  /** ISO-3166-1 alpha-2 code, e.g. "IN", "US". undefined when lookup failed. */
  countryCode?: string;
  countryName?: string;
  /** True when we could not determine country (network error / VPN) — access allowed by default. */
  indeterminate?: boolean;
}

function cachedResult(): GeoCheckResult | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as GeoCheckResult;
  } catch {
    // ignore
  }
  return null;
}

function cacheResult(result: GeoCheckResult): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function lookupIpWho(): Promise<GeoCheckResult> {
  const res = await fetchWithTimeout('https://ipwho.is/');
  if (!res.ok) throw new Error('ipwho.is failed');
  const data = await res.json();
  if (!data.success || !data.country_code) throw new Error('ipwho.is incomplete');
  return {
    allowed: data.country_code === ALLOWED_COUNTRY_CODE,
    countryCode: data.country_code,
    countryName: data.country,
  };
}

async function lookupFreeIpApi(): Promise<GeoCheckResult> {
  const res = await fetchWithTimeout('https://freeipapi.com/api/json');
  if (!res.ok) throw new Error('freeipapi failed');
  const data = await res.json();
  if (!data.countryCode) throw new Error('freeipapi incomplete');
  return {
    allowed: data.countryCode === ALLOWED_COUNTRY_CODE,
    countryCode: data.countryCode,
    countryName: data.countryName,
  };
}

/**
 * Performs a parallel HTTPS IP-based country lookup.
 * Returns `allowed: true` only for India (IN), or `allowed: true, indeterminate: true`
 * if all providers fail or time out.
 */
export async function checkGeoAccess(): Promise<GeoCheckResult> {
  // Always allow localhost and development environments immediately
  if (
    import.meta.env.DEV ||
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '0.0.0.0'))
  ) {
    return { allowed: true, countryCode: 'IN', countryName: 'India' };
  }

  // Return cached result for this browser tab
  const cached = cachedResult();
  if (cached) return cached;

  try {
    const result = await Promise.any([lookupIpWho(), lookupFreeIpApi()]);
    cacheResult(result);
    return result;
  } catch {
    // Both providers failed or timed out — fail open cleanly
    const fallback: GeoCheckResult = { allowed: true, indeterminate: true };
    cacheResult(fallback);
    return fallback;
  }
}

/** Clears the session geo-cache (useful for testing). */
export function clearGeoCache(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
