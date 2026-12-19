/**
 * GPX 1.0/1.1 parser, cumulative arc-length walker, and turn-cue detector.
 *
 * Adapted from OpenMotoDash / better-dash (`dash_ui/gpx.py`),
 * licensed under the Apache License, Version 2.0.
 * Modifications: Ported from Python ElementTree/bisect to TypeScript DOMParser and
 * binary search for FindLostPuppy browser/Android WebView execution.
 */

import type { GpxTrack, NextTurnCue, TrackPoint } from '../types/navigation';
import { haversineMeters, initialBearingDeg } from './geoNavigation';

function bisectRight(arr: number[], value: number, lo = 0, hi = arr.length): number {
  let l = lo;
  let r = hi;
  while (l < r) {
    const mid = (l + r) >> 1;
    if (value < arr[mid]) r = mid;
    else l = mid + 1;
  }
  return l;
}

function bisectLeft(arr: number[], value: number, lo = 0, hi = arr.length): number {
  let l = lo;
  let r = hi;
  while (l < r) {
    const mid = (l + r) >> 1;
    if (arr[mid] < value) l = mid + 1;
    else r = mid;
  }
  return l;
}

/** Computes cumulative arc lengths and bounding box for a sequence of TrackPoints. */
export function buildTrack(name: string, points: TrackPoint[]): GpxTrack {
  if (points.length === 0) {
    return {
      name,
      points: [],
      cumulativeM: [],
      totalM: 0,
      bbox: [0, 0, 0, 0],
    };
  }

  const cumulativeM: number[] = [0];
  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLon = points[0].lon;
  let maxLon = points[0].lon;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    cumulativeM.push(
      cumulativeM[i - 1] + haversineMeters(prev.lat, prev.lon, curr.lat, curr.lon)
    );
    if (curr.lat < minLat) minLat = curr.lat;
    if (curr.lat > maxLat) maxLat = curr.lat;
    if (curr.lon < minLon) minLon = curr.lon;
    if (curr.lon > maxLon) maxLon = curr.lon;
  }

  return {
    name,
    points,
    cumulativeM,
    totalM: cumulativeM[cumulativeM.length - 1] ?? 0,
    bbox: [minLat, minLon, maxLat, maxLon],
  };
}

/**
 * Parses GPX 1.0/1.1 XML text into a GpxTrack.
 * Namespace-agnostic: prefers `<trkpt>`, falling back to `<rtept>`, then `<wpt>`.
 */
export function parseGpxXml(xmlText: string, fallbackName = 'Trail Route'): GpxTrack {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const parserError = doc.getElementsByTagName('parsererror');
  if (parserError.length > 0) {
    throw new Error('Invalid GPX XML file');
  }

  // Extract first non-empty <name>
  let name = fallbackName;
  const nameNodes = doc.getElementsByTagNameNS('*', 'name');
  for (let i = 0; i < nameNodes.length; i++) {
    const text = nameNodes[i].textContent?.trim();
    if (text) {
      name = text;
      break;
    }
  }

  const points: TrackPoint[] = [];
  const tags = ['trkpt', 'rtept', 'wpt'] as const;
  for (const tag of tags) {
    const els = doc.getElementsByTagNameNS('*', tag);
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const latStr = el.getAttribute('lat');
      const lonStr = el.getAttribute('lon');
      if (latStr == null || lonStr == null) continue;
      const lat = Number(latStr);
      const lon = Number(lonStr);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;

      const eleNode = el.getElementsByTagNameNS('*', 'ele')[0];
      const timeNode = el.getElementsByTagNameNS('*', 'time')[0];
      const eleVal = eleNode?.textContent ? Number(eleNode.textContent) : undefined;
      points.push({
        lat,
        lon,
        eleM: eleVal !== undefined && Number.isFinite(eleVal) ? eleVal : undefined,
        timeIso: timeNode?.textContent?.trim() || undefined,
      });
    }
    if (points.length > 0) break;
  }

  return buildTrack(name, points);
}

/** Linear-interpolates `(lat, lon, bearingDeg)` at arc length `meters` along `track`. */
export function positionAtMeters(
  track: GpxTrack,
  meters: number
): { lat: number; lon: number; bearingDeg: number } {
  const pts = track.points;
  if (pts.length === 0) return { lat: 0, lon: 0, bearingDeg: 0 };
  if (pts.length === 1 || track.totalM <= 0) {
    return { lat: pts[0].lat, lon: pts[0].lon, bearingDeg: 0 };
  }

  const m = Math.max(0, Math.min(meters, track.totalM));
  const rawIdx = bisectRight(track.cumulativeM, m) - 1;
  const i = Math.max(0, Math.min(rawIdx, pts.length - 2));
  const segStart = track.cumulativeM[i];
  const segEnd = track.cumulativeM[i + 1];
  const segLen = Math.max(1e-6, segEnd - segStart);
  const t = (m - segStart) / segLen;
  const a = pts[i];
  const b = pts[i + 1];
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lon: a.lon + (b.lon - a.lon) * t,
    bearingDeg: initialBearingDeg(a.lat, a.lon, b.lat, b.lon),
  };
}

/** Returns the arc-length (m) of the track point closest to `(lat, lon)`. */
export function nearestArcMeters(
  track: GpxTrack,
  lat: number,
  lon: number
): { arcM: number; distanceToTrackM: number } {
  if (track.points.length === 0 || track.cumulativeM.length === 0) {
    return { arcM: 0, distanceToTrackM: Infinity };
  }
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < track.points.length; i++) {
    const p = track.points[i];
    const d = haversineMeters(lat, lon, p.lat, p.lon);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return {
    arcM: track.cumulativeM[bestIdx],
    distanceToTrackM: bestDist,
  };
}

/** Thins a track for fast polyline rendering while preserving the end point. */
export function decimateTrack(points: TrackPoint[], maxPoints = 600): TrackPoint[] {
  const n = points.length;
  if (n <= maxPoints) return points.slice();
  const step = n / maxPoints;
  const out: TrackPoint[] = [];
  for (let i = 0; Math.floor(i) < n; i += step) {
    out.push(points[Math.floor(i)]);
  }
  const last = points[n - 1];
  if (out[out.length - 1] !== last) {
    out.push(last);
  }
  return out;
}

/**
 * Finds the next significant turn ahead within `lookaheadM` along `track`,
 * smoothing over `±smoothM` to filter GPS jitter. Ported from `dash_ui/gpx.py`.
 */
export function nextTurnCue(
  track: GpxTrack,
  arcM: number,
  options?: {
    lookaheadM?: number;
    minAngleDeg?: number;
    smoothM?: number;
  }
): NextTurnCue | null {
  const lookaheadM = options?.lookaheadM ?? 1200;
  const minAngleDeg = options?.minAngleDeg ?? 25;
  const smoothM = options?.smoothM ?? 40;

  const pts = track.points;
  const cum = track.cumulativeM;
  const n = pts.length;
  if (n < 3 || cum.length !== n) return null;

  const startI = Math.max(1, Math.min(bisectRight(cum, arcM), n - 2));
  const limitM = arcM + lookaheadM;

  for (let j = startI; j < n - 1; j++) {
    if (cum[j] > limitM) break;

    let k = bisectLeft(cum, cum[j] - smoothM, 0, j + 1);
    k = Math.max(0, Math.min(k, j - 1));

    let mIdx = bisectLeft(cum, cum[j] + smoothM, j + 1, n);
    mIdx = Math.min(mIdx, n - 1);
    if (mIdx <= j) mIdx = Math.min(j + 1, n - 1);

    if (k === j || mIdx === j) continue;

    const bearingIn = initialBearingDeg(pts[k].lat, pts[k].lon, pts[j].lat, pts[j].lon);
    const bearingOut = initialBearingDeg(pts[j].lat, pts[j].lon, pts[mIdx].lat, pts[mIdx].lon);
    const delta = (((bearingOut - bearingIn + 180) % 360) + 360) % 360 - 180;

    if (Math.abs(delta) >= minAngleDeg) {
      return {
        distanceM: Math.max(0, cum[j] - arcM),
        turnAngleDeg: delta,
      };
    }
  }
  return null;
}
