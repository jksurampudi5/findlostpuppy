/**
 * Geodesic and Web-Mercator HUD utilities.
 *
 * Adapted from OpenMotoDash / better-dash (`dash_ui/gpx.py` and `dash_ui/qt_renderer.py`),
 * licensed under the Apache License, Version 2.0.
 * Modifications: Ported from Python to TypeScript for FindLostPuppy browser/Capacitor runtime
 * and extended with formatting and walking-speed ETA helpers.
 */

/** Mean Earth radius (IUGG), matching `dash_ui/gpx.py` EARTH_R_M. */
export const EARTH_R_M = 6_371_008.8;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/** Great-circle Haversine distance in meters between two WGS-84 coordinates. */
export function haversineMeters(
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number
): number {
  const p1 = aLat * DEG_TO_RAD;
  const p2 = bLat * DEG_TO_RAD;
  const dp = (bLat - aLat) * DEG_TO_RAD;
  const dl = (bLon - aLon) * DEG_TO_RAD;
  const sinDp = Math.sin(dp / 2);
  const sinDl = Math.sin(dl / 2);
  const h = sinDp * sinDp + Math.cos(p1) * Math.cos(p2) * sinDl * sinDl;
  return 2 * EARTH_R_M * Math.asin(Math.min(1, Math.sqrt(Math.max(0, h))));
}

/** Initial forward bearing in degrees [0, 360) from point A to point B. */
export function initialBearingDeg(
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number
): number {
  const p1 = aLat * DEG_TO_RAD;
  const p2 = bLat * DEG_TO_RAD;
  const dl = (bLon - aLon) * DEG_TO_RAD;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * RAD_TO_DEG) + 360) % 360;
}

/**
 * Web-Mercator ground resolution in meters per CSS pixel at `lat` and `zoom`.
 * Note: MapLibre uses 512px tile size internally (256px at zoom - 1), while standard
 * OSM slippy-map math uses 156543.03 * cos(lat) / 2^z for 256px tiles. MapLibre zoom z
 * corresponds to OSM raster zoom z + 1 when displaying 512px vector tiles; however
 * MapLibre's zoom scale matches `78271.517 * cos(lat) / 2^z` for 512px tiles.
 * We provide both helpers cleanly; `metersPerPixelMapLibre` is used for MapLibre's scale bar.
 */
export function metersPerPixelOsm256(lat: number, zoom: number): number {
  return (156543.03 * Math.cos(lat * DEG_TO_RAD)) / Math.pow(2, zoom);
}

export function metersPerPixelMapLibre(lat: number, zoom: number): number {
  // 2*pi*R / 512 = 78271.516964...
  return (78271.516964 * Math.cos(lat * DEG_TO_RAD)) / Math.pow(2, zoom);
}

const NICE_SCALE_METERS = [
  10, 20, 50, 100, 200, 500,
  1_000, 2_000, 5_000, 10_000, 20_000, 50_000, 100_000,
] as const;

/**
 * Picks a round metric scale-bar step near `targetPx` pixels, adapted from
 * OpenMotoDash `QtRenderer._draw_scale_bar`.
 */
export function pickScaleBarStep(
  lat: number,
  zoom: number,
  targetPx = 80
): { meters: number; pixels: number; label: string } {
  const mpp = Math.max(0.01, metersPerPixelMapLibre(lat, zoom));
  const targetM = targetPx * mpp;
  let chosen: number = NICE_SCALE_METERS[0];
  let bestDiff = Math.abs(chosen - targetM);
  for (const candidate of NICE_SCALE_METERS) {
    const diff = Math.abs(candidate - targetM);
    if (diff < bestDiff) {
      bestDiff = diff;
      chosen = candidate;
    }
  }
  const pixels = Math.max(24, Math.round(chosen / mpp));
  const label = chosen < 1000 ? `${chosen} m` : `${chosen / 1000} km`;
  return { meters: chosen, pixels, label };
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  if (meters < 10_000) return `${(meters / 1000).toFixed(2)} km`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function estimateWalkingEtaSeconds(
  distanceM: number,
  speedKmh = 4.5
): number {
  if (!Number.isFinite(distanceM) || distanceM <= 0) return 0;
  const speedMps = Math.max(0.5, (speedKmh * 1000) / 3600);
  return Math.round(distanceM / speedMps);
}

export function formatEta(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '< 1 min';
  const mins = Math.round(seconds / 60);
  if (mins < 1) return '< 1 min';
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

export function formatCardinalDirection(bearingDeg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
  const normalized = ((bearingDeg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return dirs[idx];
}

export function formatRelativeAge(timestampMs: number, nowMs = Date.now()): string {
  if (!Number.isFinite(timestampMs) || timestampMs <= 0) return 'Unknown';
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}
