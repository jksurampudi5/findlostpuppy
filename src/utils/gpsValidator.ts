/**
 * GPS coordinate, timestamp, accuracy, and speed-spike validator.
 * Ensures invalid, null-island, or stale backend telemetry is safely surfaced
 * rather than rendered as a live fix.
 */

import type { SignalFreshness } from '../types/navigation';
import { haversineMeters } from './geoNavigation';

export const GPS_LIVE_THRESHOLD_MS = 30_000;     // < 30s = live
export const GPS_DELAYED_THRESHOLD_MS = 300_000; // 30s..5m = delayed; > 5m = stale
export const OWNER_FIX_TIMEOUT_MS = 15_000;      // adapted from OpenMotoDash FIX_TIMEOUT pattern
export const MAX_FUTURE_DRIFT_MS = 60_000;
export const MAX_PLAUSIBLE_DOG_SPEED_KMH = 120;

export interface CoordinateValidationResult {
  valid: boolean;
  reason?: string;
}

/** Validates raw WGS-84 coordinates and rejects NaN, out-of-range, and (0, 0) fixes. */
export function validateGpsCoordinate(lat: unknown, lon: unknown): CoordinateValidationResult {
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    return { valid: false, reason: 'Coordinates must be numbers' };
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { valid: false, reason: 'Coordinates must be finite' };
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return { valid: false, reason: 'Coordinates out of WGS-84 bounds' };
  }
  if (Math.abs(lat) < 1e-6 && Math.abs(lon) < 1e-6) {
    return { valid: false, reason: 'Rejected null-island (0, 0) GPS fix' };
  }
  return { valid: true };
}

/** Validates telemetry timestamp against excessive future clock skew. */
export function validateGpsTimestamp(
  timestampMs: unknown,
  nowMs = Date.now()
): CoordinateValidationResult {
  if (typeof timestampMs !== 'number' || !Number.isFinite(timestampMs) || timestampMs <= 0) {
    return { valid: false, reason: 'Invalid GPS timestamp' };
  }
  if (timestampMs - nowMs > MAX_FUTURE_DRIFT_MS) {
    return { valid: false, reason: 'GPS timestamp is too far in the future' };
  }
  return { valid: true };
}

/** Classifies GPS fix freshness based on age. */
export function classifySignalFreshness(
  timestampMs: number,
  gpsValid: boolean,
  isOffline = false,
  nowMs = Date.now()
): SignalFreshness {
  if (isOffline) return 'offline';
  if (!gpsValid || !Number.isFinite(timestampMs) || timestampMs <= 0) return 'stale';
  const ageMs = Math.max(0, nowMs - timestampMs);
  if (ageMs <= GPS_LIVE_THRESHOLD_MS) return 'live';
  if (ageMs <= GPS_DELAYED_THRESHOLD_MS) return 'delayed';
  return 'stale';
}

/** Rejects implausible GPS teleportation spikes between two consecutive fixes. */
export function isPlausibleMovement(
  prev: { lat: number; lon: number; timestampMs: number },
  next: { lat: number; lon: number; timestampMs: number },
  maxSpeedKmh = MAX_PLAUSIBLE_DOG_SPEED_KMH
): boolean {
  const dtSec = (next.timestampMs - prev.timestampMs) / 1000;
  if (dtSec <= 0) return true;
  const distM = haversineMeters(prev.lat, prev.lon, next.lat, next.lon);
  // Allow small jitter up to 150m regardless of tiny dt
  if (distM <= 150) return true;
  const speedKmh = (distM / dtSec) * 3.6;
  return speedKmh <= maxSpeedKmh;
}
