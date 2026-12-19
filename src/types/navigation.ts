export type NavViewMode = 'north' | 'heading' | 'behind';

export type CompassMode = 'bubble' | 'bar';

export type GpsSourceMode = 'live' | 'simulated';

export type SignalFreshness = 'live' | 'delayed' | 'stale' | 'offline';

export type CollarConnectionStatus =
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'simulated';

export interface GpsFix {
  lat: number;
  lon: number;
  speedKmh: number;
  bearingDeg: number;
  accuracyM?: number;
  timestampMs: number;
  source: 'gps' | 'network' | 'simulated';
}

export interface DogTelemetry {
  dogId: string;
  dogName: string;
  breed?: string;
  photoUrl?: string;
  collarId?: string;
  lat: number;
  lon: number;
  speedKmh?: number;
  bearingDeg?: number;
  accuracyM?: number;
  batteryPct?: number | null;
  gpsValid: boolean;
  timestampMs: number;
  freshness: SignalFreshness;
  connectionStatus: CollarConnectionStatus;
  sourceLabel: string;
}

export interface TrackPoint {
  lat: number;
  lon: number;
  eleM?: number;
  timeIso?: string;
}

export interface GpxTrack {
  name: string;
  points: TrackPoint[];
  cumulativeM: number[];
  totalM: number;
  bbox: [number, number, number, number]; // [minLat, minLon, maxLat, maxLon]
}

export interface NextTurnCue {
  distanceM: number;
  turnAngleDeg: number; // positive = right, negative = left, [-180, 180]
}

export interface RouteSummary {
  /** GeoJSON coordinate order: [lon, lat][] */
  coordinates: [number, number][];
  distanceM: number;
  etaSeconds: number;
  source: 'gpx' | 'osrm' | 'direct';
}

export interface TileCoord {
  z: number;
  x: number;
  y: number;
}

export type CardinalQuadrant = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';

export interface NearbyPlace {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distanceM: number;
  bearingDeg: number;
  quadrant: CardinalQuadrant;
  category: string;
}

export interface TrackingSessionSummary {
  startedAtMs: number;
  endedAtMs: number;
  durationSec: number;
  totalDistanceM: number;
  maxDistanceFromBaseM: number;
  pointCount: number;
}
