/**
 * Route guidance & ETA calculator.
 * Always produces an instant offline direct-bearing route and walking ETA;
 * optionally upgrades to an OSRM footpath route when online without paid keys.
 */

import type { RouteSummary } from '../types/navigation';
import {
  estimateWalkingEtaSeconds,
  haversineMeters,
} from '../utils/geoNavigation';

interface CachedRouteEntry {
  key: string;
  summary: RouteSummary;
  fetchedAtMs: number;
}

const ROUTE_CACHE_TTL_MS = 20_000;
const MIN_REFETCH_MOVE_M = 25;

let lastCache: CachedRouteEntry | null = null;

/** Computes an immediate offline direct geodesic route + walking ETA. */
export function buildDirectRoute(
  ownerLat: number,
  ownerLon: number,
  dogLat: number,
  dogLon: number
): RouteSummary {
  const distanceM = haversineMeters(ownerLat, ownerLon, dogLat, dogLon);
  return {
    coordinates: [
      [ownerLon, ownerLat],
      [dogLon, dogLat],
    ],
    distanceM,
    etaSeconds: estimateWalkingEtaSeconds(distanceM),
    source: 'direct',
  };
}

/**
 * Queries the public OSRM foot routing endpoint when online; falls back to
 * `buildDirectRoute` on timeout, offline, or non-OK response.
 */
export async function fetchFootRouteWithFallback(
  ownerLat: number,
  ownerLon: number,
  dogLat: number,
  dogLon: number,
  signal?: AbortSignal
): Promise<RouteSummary> {
  const direct = buildDirectRoute(ownerLat, ownerLon, dogLat, dogLon);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return direct;
  }

  // Skip remote routing for very short distances (< 40m)
  if (direct.distanceM < 40) {
    return direct;
  }

  const key = `${ownerLat.toFixed(4)},${ownerLon.toFixed(4)}->${dogLat.toFixed(4)},${dogLon.toFixed(4)}`;
  const now = Date.now();
  if (lastCache && now - lastCache.fetchedAtMs < ROUTE_CACHE_TTL_MS) {
    if (lastCache.key === key) {
      return lastCache.summary;
    }
    const [oPart, dPart] = lastCache.key.split('->');
    if (oPart && dPart) {
      const [cOLat, cOLon] = oPart.split(',').map(Number);
      const [cDLat, cDLon] = dPart.split(',').map(Number);
      if (
        haversineMeters(ownerLat, ownerLon, cOLat, cOLon) < MIN_REFETCH_MOVE_M &&
        haversineMeters(dogLat, dogLon, cDLat, cDLon) < MIN_REFETCH_MOVE_M
      ) {
        return lastCache.summary;
      }
    }
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const url =
      `https://router.project-osrm.org/route/v1/foot/` +
      `${ownerLon.toFixed(6)},${ownerLat.toFixed(6)};${dogLon.toFixed(6)},${dogLat.toFixed(6)}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return direct;
    const data = await res.json();
    const route = data?.routes?.[0];
    const coords = route?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) {
      return direct;
    }
    const distanceM = Number.isFinite(route.distance) ? Number(route.distance) : direct.distanceM;
    // OSRM foot speed can be optimistic or fast; clamp with walking ETA floor
    const osrmDuration = Number.isFinite(route.duration) ? Number(route.duration) : 0;
    const etaSeconds = Math.max(
      osrmDuration,
      estimateWalkingEtaSeconds(distanceM)
    );
    const summary: RouteSummary = {
      coordinates: coords as [number, number][],
      distanceM,
      etaSeconds,
      source: 'osrm',
    };
    lastCache = { key, summary, fetchedAtMs: Date.now() };
    return summary;
  } catch {
    return direct;
  } finally {
    window.clearTimeout(timer);
  }
}
