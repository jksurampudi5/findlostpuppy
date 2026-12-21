/**
 * Sample dog & owner coordinates and GPX trail generator for Phase 2/3
 * prototype & offline demonstration (until live collar hardware is connected).
 */

import type { LostReport } from '../types';
import type { GpxTrack, TrackPoint } from '../types/navigation';
import { buildTrack, parseGpxXml } from '../utils/gpxParser';

// Default anchor: KBR Park Perimeter Trail, Hyderabad, Telangana, India
const DEFAULT_ANCHOR = { lat: 17.4239, lon: 78.4138, areaName: 'Jubilee Hills / KBR Park, Hyderabad' };

/** Sample GPX 1.1 trail representing a missing pup's movement corridor (~1.35 km). */
export const SAMPLE_GPX_XML = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="FindLostPuppy-OpenMotoDash" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>KBR Perimeter Search Trail</name>
  </metadata>
  <trk>
    <name>KBR Perimeter Search Trail</name>
    <trkseg>
      <trkpt lat="17.4216" lon="78.4119"><ele>542</ele></trkpt>
      <trkpt lat="17.4224" lon="78.4126"><ele>543</ele></trkpt>
      <trkpt lat="17.4235" lon="78.4131"><ele>545</ele></trkpt>
      <trkpt lat="17.4247" lon="78.4138"><ele>546</ele></trkpt>
      <trkpt lat="17.4256" lon="78.4152"><ele>548</ele></trkpt>
      <trkpt lat="17.4262" lon="78.4169"><ele>547</ele></trkpt>
      <trkpt lat="17.4254" lon="78.4184"><ele>544</ele></trkpt>
      <trkpt lat="17.4241" lon="78.4193"><ele>541</ele></trkpt>
      <trkpt lat="17.4228" lon="78.4197"><ele>540</ele></trkpt>
      <trkpt lat="17.4217" lon="78.4185"><ele>539</ele></trkpt>
      <trkpt lat="17.4210" lon="78.4168"><ele>540</ele></trkpt>
    </trkseg>
  </trk>
</gpx>`;

export interface SampleScenario {
  dogId: string;
  dogName: string;
  breed: string;
  photoUrl?: string;
  collarId: string;
  areaLabel: string;
  ownerStart: { lat: number; lon: number; bearingDeg: number };
  track: GpxTrack;
  initialDogArcM: number;
}

/**
 * Builds a sample search scenario. If `report` has valid coordinates (or `anchorCoords`
 * is provided), centers a realistic ~1.1 km search trail around those coordinates;
 * otherwise uses the built-in `SAMPLE_GPX_XML` trail.
 */
export function buildSampleScenario(
  report?: LostReport | null,
  anchorCoords?: { lat: number; lon: number } | null
): SampleScenario {
  const dogName = report?.dog?.name || 'Sonu (Sample)';
  const breed = report?.dog?.breed || 'Indian Pariah / Indie';
  const dogId = report?.id || 'SAMPLE-PUP-01';
  const photoUrl = report?.dog?.primaryPhoto || undefined;
  const collarId = report?.dog?.collarInfo
    ? `TAG-${dogId.slice(-4).toUpperCase()}`
    : 'SIM-COLLAR-01';

  const hasReportCoords =
    typeof report?.lastKnownLatitude === 'number' &&
    typeof report?.lastKnownLongitude === 'number' &&
    Math.abs(report.lastKnownLatitude) > 0.001 &&
    Math.abs(report.lastKnownLongitude) > 0.001;

  const baseLat = hasReportCoords
    ? (report!.lastKnownLatitude as number)
    : anchorCoords?.lat ?? DEFAULT_ANCHOR.lat;
  const baseLon = hasReportCoords
    ? (report!.lastKnownLongitude as number)
    : anchorCoords?.lon ?? DEFAULT_ANCHOR.lon;

  // Use exact SAMPLE_GPX_XML when on default anchor, or synthesize a clean curved trail around custom anchor
  let track: GpxTrack;
  if (!hasReportCoords && !anchorCoords) {
    track = parseGpxXml(SAMPLE_GPX_XML, 'KBR Perimeter Search Trail');
  } else {
    const offsets: Array<[number, number]> = [
      [-0.0022, -0.0018],
      [-0.0014, -0.0011],
      [-0.0004, -0.0007],
      [0.0008, -0.0001],
      [0.0017, 0.0012],
      [0.0023, 0.0029],
      [0.0015, 0.0044],
      [0.0002, 0.0052],
      [-0.0010, 0.0055],
      [-0.0020, 0.0043],
    ];
    const points: TrackPoint[] = offsets.map(([dLat, dLon]) => ({
      lat: baseLat + dLat,
      lon: baseLon + dLon,
    }));
    track = buildTrack(`${dogName} Search Trail`, points);
  }

  const startPt = track.points[0] ?? { lat: baseLat, lon: baseLon };
  return {
    dogId,
    dogName,
    breed,
    photoUrl,
    collarId,
    areaLabel:
      report?.lastKnownLocation ||
      report?.ownerApproximateLocation ||
      DEFAULT_ANCHOR.areaName,
    ownerStart: {
      lat: startPt.lat - 0.0006,
      lon: startPt.lon - 0.0005,
      bearingDeg: 35,
    },
    track,
    initialDogArcM: Math.min(track.totalM * 0.45, Math.max(250, track.totalM * 0.35)),
  };
}
