/**
 * Slippy-map XYZ tile coordinate math & offline corridor planning helpers.
 *
 * Adapted from OpenMotoDash / better-dash (`dash_ui/tiles.py`),
 * licensed under the Apache License, Version 2.0.
 * Modifications: Ported from Python to TypeScript for client-side offline cache
 * budgeting and corridor tile planning.
 */

import type { TileCoord } from '../types/navigation';

export const TILE_SIZE = 256;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/** `(lat, lon)` -> integer `(x, y)` tile index at `zoom`. */
export function deg2num(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const { x, y } = deg2numFloat(lat, lon, zoom);
  return { x: Math.floor(x), y: Math.floor(y) };
}

/** `(lat, lon)` -> fractional `(x, y)` tile coordinate for sub-tile placement. */
export function deg2numFloat(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const latRad = clampedLat * DEG_TO_RAD;
  const n = Math.pow(2, zoom);
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

/** Inverse of `deg2num` -> `(lat, lon)` in degrees for tile NW corner. */
export function num2deg(x: number, y: number, zoom: number): { lat: number; lon: number } {
  const n = Math.pow(2, zoom);
  const lon = (x / n) * 360 - 180;
  const lat = Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * RAD_TO_DEG;
  return { lat, lon };
}

/** How many tiles wide `km` is at `lat` and `zoom` (256px Web-Mercator tiles). */
export function kmToTilePadding(km: number, lat: number, zoom: number): number {
  if (km <= 0) return 0;
  const mpp = (156543.03 * Math.cos(lat * DEG_TO_RAD)) / Math.pow(2, zoom);
  const tileM = mpp * TILE_SIZE;
  if (tileM <= 0) return 0;
  return Math.max(0, Math.ceil((km * 1000) / tileM));
}

/** Deduplicated tiles within `bufferKm` of every `(lat, lon)` point. */
export function tilesAlongCorridor(
  points: ReadonlyArray<{ lat: number; lon: number }>,
  zoom: number,
  bufferKm = 1.0
): TileCoord[] {
  const seen = new Map<string, TileCoord>();
  const n = Math.pow(2, zoom);
  for (const pt of points) {
    const pad = kmToTilePadding(bufferKm, pt.lat, zoom);
    const { x, y } = deg2num(pt.lat, pt.lon, zoom);
    for (let dx = -pad; dx <= pad; dx++) {
      for (let dy = -pad; dy <= pad; dy++) {
        const ny = y + dy;
        if (ny >= 0 && ny < n) {
          const nx = ((x + dx) % n + n) % n;
          const key = `${zoom}/${nx}/${ny}`;
          if (!seen.has(key)) seen.set(key, { z: zoom, x: nx, y: ny });
        }
      }
    }
  }
  return Array.from(seen.values());
}

/** Inflates a `[minLat, minLon, maxLat, maxLon]` bbox by `km` in each direction. */
export function expandBboxKm(
  minLat: number,
  minLon: number,
  maxLat: number,
  maxLon: number,
  km: number
): [number, number, number, number] {
  if (km <= 0) return [minLat, minLon, maxLat, maxLon];
  const dLat = km / 111.32;
  const avgLat = (minLat + maxLat) / 2;
  const dLon = km / (111.32 * Math.max(0.05, Math.cos(avgLat * DEG_TO_RAD)));
  return [minLat - dLat, minLon - dLon, maxLat + dLat, maxLon + dLon];
}

/** Every XYZ tile intersecting `[minLat, minLon, maxLat, maxLon]` at `zoom`. */
export function tilesInBbox(
  minLat: number,
  minLon: number,
  maxLat: number,
  maxLon: number,
  zoom: number
): TileCoord[] {
  const nw = deg2num(maxLat, minLon, zoom);
  const se = deg2num(minLat, maxLon, zoom);
  const xLo = Math.min(nw.x, se.x);
  const xHi = Math.max(nw.x, se.x);
  const yLo = Math.min(nw.y, se.y);
  const yHi = Math.max(nw.y, se.y);
  const n = Math.pow(2, zoom);
  const out: TileCoord[] = [];
  for (let x = xLo; x <= xHi; x++) {
    for (let y = yLo; y <= yHi; y++) {
      if (y >= 0 && y < n) {
        const nx = ((x % n) + n) % n;
        out.push({ z: zoom, x: nx, y });
      }
    }
  }
  return out;
}
