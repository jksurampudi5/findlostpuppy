import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowUp,
  Camera,
  CheckCircle2,
  Car,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Crosshair,
  Flag,
  Layers,
  Loader2,
  Map as MapIcon,
  Minus,
  Navigation,
  Play,
  Plus,
  RotateCcw,
  Search,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { NearbyPlace, RouteSummary } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { storageService } from '../services/storageService';
import {
  DEFAULT_DISCOVERY_RADIUS_M,
  bearingToQuadrant,
  fetchNearbyPlaces,
} from '../services/nearbyPlacesService';
import {
  buildDirectRoute,
  fetchFootRouteWithFallback,
} from '../services/routeGuidanceService';
import {
  formatCardinalDirection,
  formatDistance,
  formatEta,
  haversineMeters,
  initialBearingDeg,
} from '../utils/geoNavigation';
import { isPlausibleMovement, validateGpsCoordinate } from '../utils/gpsValidator';
import { BackButton } from '../components/ui/back-button';
import { VillageDogTransition } from '../components/ui/VillageDogTransition';
import { travelMemoryService, type TravelMemory } from '../services/travelMemoryService';
import './BetterDashV2Page.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

/**
 * Standalone OpenMotoDash/better-dash inspired Royal Enfield Tripper TFT
 * navigation component (`/better-dash`).
 *
 * Key upgrades over the original Travel Tracker (left untouched):
 *  - Zero GPS cache delay (`maximumAge: 0`) for live bike-speed response.
 *  - Local arc-length snap-to-route math (adapted from `better-dash` `dash_ui/gpx.py`)
 *    giving instant travelled meters, remaining road meters, and turn countdown
 *    with ZERO per-tick network calls (re-fetches OSRM only if off-route > 40 m).
 *  - Persistent clickable "Destination Reached" modal pop-up with auto-stop
 *    (arrival radius 55 m + manual "Mark Reached" button).
 *  - Balanced Z 16.0 riding field-of-view so lakes, fields, and buildings on
 *    both left and right sides remain visible.
 */

type BasemapMode = 'satellite' | 'roads';
type NavUiMode = 'tripper' | 'auto';
type TurnKind = 'straight' | 'slight-left' | 'left' | 'slight-right' | 'right' | 'uturn' | 'arrive';

interface SearchResultItem {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  distanceM: number;
  bearingDeg: number;
  category: string;
}

interface TurnManeuver {
  kind: TurnKind;
  label: string;
  distM: number;
}

interface LiveFix {
  lat: number;
  lon: number;
  speedKmh: number;
  bearingDeg: number;
  accuracyM?: number;
  timestampMs: number;
}

interface ArrivalSummary {
  destinationName: string;
  durationSec: number;
  travelledM: number;
  maxFromBaseM: number;
}

interface OSRMStepManeuver {
  kind: TurnKind;
  instruction: string;
  roadName: string;
  location: [number, number]; // [lon, lat]
  cumDistM: number;
}

interface RichRouteSummary extends RouteSummary {
  steps?: OSRMStepManeuver[];
}

interface RouteProgress {
  snappedLat: number;
  snappedLon: number;
  offRouteM: number;
  closestIdx: number;
  remainingM: number;
  progressRatio: number; // 0..1
  nextTurnKind: TurnKind;
  nextTurnLabel: string;
  nextTurnDistM: number;
  thenTurn: TurnManeuver | null;
}

const ARRIVAL_RADIUS_M = 55;
const OFF_ROUTE_REFETCH_M = 40;
const RIDING_ZOOM = 17.2;
const IDLE_ZOOM = 14.0;

const APPLE_DARK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  name: 'TrackoV2 Apple Dark Nav',
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    openmaptiles: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
    },
  },
  layers: [
    {
      id: 'ad-bg',
      type: 'background',
      paint: { 'background-color': '#0b1120' },
    },
    {
      id: 'ad-park',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'park',
      paint: { 'fill-color': '#0f2922' },
    },
    {
      id: 'ad-water',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'water',
      paint: { 'fill-color': '#0e3a5c' },
    },
    {
      id: 'ad-waterway',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'waterway',
      minzoom: 11,
      paint: {
        'line-color': '#1d6fa5',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.2, 16, 4],
      },
    },
    {
      id: 'ad-buildings-2d',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 13.5,
      paint: {
        'fill-color': '#1e293b',
        'fill-outline-color': '#475569',
      },
    },
    {
      id: 'ad-buildings-3d',
      type: 'fill-extrusion',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 15,
      paint: {
        'fill-extrusion-color': '#273549',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.85,
        'fill-extrusion-vertical-gradient': true,
      },
    },
    {
      id: 'ad-roads-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 10,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#020617',
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          10,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 3.2, ['secondary', 'tertiary'], 2, 1.1],
          15,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 10.5, ['secondary', 'tertiary'], 7.5, 4.5],
          18,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 20, ['secondary', 'tertiary'], 14, 9],
        ],
      },
    },
    {
      id: 'ad-roads-line',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 10,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': [
          'match',
          ['get', 'class'],
          ['motorway', 'trunk'],
          '#f97316',
          'primary',
          '#eab308',
          ['secondary', 'tertiary'],
          '#60a5fa',
          '#475569',
        ],
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          10,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 2, ['secondary', 'tertiary'], 1.2, 0.7],
          15,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 7.2, ['secondary', 'tertiary'], 5, 2.8],
          18,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 15, ['secondary', 'tertiary'], 10.5, 6],
        ],
      },
    },
    {
      id: 'ad-roads-lane-dash',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]],
      minzoom: 15.5,
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': 'rgba(255, 255, 255, 0.45)',
        'line-dasharray': [2.5, 2.5],
        'line-width': ['interpolate', ['linear'], ['zoom'], 15.5, 0.9, 18, 2],
      },
    },
    {
      id: 'ad-road-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 12,
      layout: {
        'symbol-placement': 'line',
        'text-field': ['coalesce', ['get', 'ref'], ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11.5,
        'text-padding': 8,
        'symbol-spacing': 300,
      },
      paint: {
        'text-color': '#f8fafc',
        'text-halo-color': '#020617',
        'text-halo-width': 2,
      },
    },
    {
      id: 'ad-place-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'place',
      minzoom: 8,
      layout: {
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 13, 14, 16, 16],
        'text-padding': 8,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': '#020617',
        'text-halo-width': 2.2,
      },
    },
  ],
};

const SATELLITE_HYBRID_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  name: 'TrackoV2 Satellite Hybrid Crisp',
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    'esri-satellite': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
    openmaptiles: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
    },
  },
  layers: [
    {
      id: 'sat-base',
      type: 'raster',
      source: 'esri-satellite',
      minzoom: 0,
      maxzoom: 22,
      paint: {
        'raster-brightness-max': 0.88,
        'raster-saturation': -0.08,
        'raster-contrast': 0.08,
      },
    },
    // Water bodies & canals
    {
      id: 'sat-water',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'water',
      paint: { 'fill-color': 'rgba(14, 165, 233, 0.24)' },
    },
    {
      id: 'sat-waterway',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'waterway',
      minzoom: 12,
      paint: {
        'line-color': 'rgba(56, 189, 248, 0.65)',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.2, 16, 3.5],
      },
    },
    // Parks & green areas
    {
      id: 'sat-park-outline',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'park',
      minzoom: 13,
      paint: {
        'line-color': 'rgba(74, 222, 128, 0.55)',
        'line-width': 1.2,
      },
    },
    // Real OSM building footprints (crisp outline so buildings stand out clearly)
    {
      id: 'sat-buildings-fill',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 13.5,
      paint: {
        'fill-color': 'rgba(241, 245, 249, 0.26)',
        'fill-outline-color': 'rgba(255, 255, 255, 0.72)',
      },
    },
    // Subtle 3D building extrusions (kept translucent so roads stay dominant)
    {
      id: 'sat-buildings-3d',
      type: 'fill-extrusion',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 15,
      paint: {
        'fill-extrusion-color': '#e2e8f0',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.42,
        'fill-extrusion-vertical-gradient': true,
      },
    },
    // Tunnels / underpasses (dashed)
    {
      id: 'sat-tunnels',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'brunnel'], 'tunnel'],
      minzoom: 12,
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': 'rgba(203, 213, 225, 0.65)',
        'line-dasharray': [2, 2],
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.8, 16, 4.5],
      },
    },
    // Surface road casing (tight high-contrast casing to prevent overlapping blur)
    {
      id: 'sat-roads-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      minzoom: 11,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': 'rgba(8, 10, 14, 0.92)',
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          11,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 3.0, ['secondary', 'tertiary'], 2.2, 1.4],
          15,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 8.5, ['secondary', 'tertiary'], 6.2, 3.8],
          18,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 16, ['secondary', 'tertiary'], 11.5, 7.5],
        ],
      },
    },
    // Surface road deck
    {
      id: 'sat-roads-line',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      minzoom: 11,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': [
          'match',
          ['get', 'class'],
          ['motorway', 'trunk'],
          'rgba(255, 162, 54, 0.96)',
          'primary',
          'rgba(255, 206, 107, 0.95)',
          ['secondary', 'tertiary'],
          'rgba(255, 255, 255, 0.92)',
          'rgba(226, 232, 240, 0.78)',
        ],
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          11,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 1.7, ['secondary', 'tertiary'], 1.2, 0.7],
          15,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 5.6, ['secondary', 'tertiary'], 3.8, 2.2],
          18,
          ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 12, ['secondary', 'tertiary'], 8.2, 4.8],
        ],
      },
    },
    // Subtle lane divider dashes on major highways at close driving zoom
    {
      id: 'sat-roads-lane-dash',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]],
      minzoom: 15.5,
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': 'rgba(15, 23, 42, 0.65)',
        'line-dasharray': [2.5, 2.5],
        'line-width': ['interpolate', ['linear'], ['zoom'], 15.5, 1, 18, 2],
      },
    },
    // Bridges / flyovers (parapet casing + elevated deck)
    {
      id: 'sat-bridges-parapet',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'brunnel'], 'bridge'],
      minzoom: 12,
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': '#38bdf8',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 16, 12, 18, 20],
        'line-opacity': 0.9,
      },
    },
    {
      id: 'sat-bridges-deck',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'brunnel'], 'bridge'],
      minzoom: 12,
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: {
        'line-color': '#0f172a',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2.6, 16, 8.5, 18, 15],
      },
    },
    {
      id: 'sat-water-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'water_name',
      minzoom: 11,
      layout: {
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Italic'],
        'text-size': 11.5,
        'text-padding': 6,
      },
      paint: {
        'text-color': '#7dd3fc',
        'text-halo-color': 'rgba(8, 10, 14, 0.95)',
        'text-halo-width': 2,
      },
    },
    {
      id: 'sat-road-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 12.5,
      layout: {
        'symbol-placement': 'line',
        'text-field': ['coalesce', ['get', 'ref'], ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11.5,
        'text-padding': 8,
        'symbol-spacing': 320,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': 'rgba(8, 10, 14, 0.96)',
        'text-halo-width': 2.2,
      },
    },
    {
      id: 'sat-place-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'place',
      minzoom: 8,
      layout: {
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 13, 13.5, 16, 15.5],
        'text-padding': 8,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': 'rgba(8, 10, 14, 0.96)',
        'text-halo-width': 2.4,
      },
    },
  ],
};

function shortestAngle(fromDeg: number, toDeg: number): number {
  const delta = ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
  return fromDeg + delta;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
}

/** Precompute cumulative arc-length table for a GeoJSON `[lon, lat][]` polyline. */
function buildCumulativeMeters(coords: [number, number][]): number[] {
  const cum: number[] = [0];
  for (let i = 1; i < coords.length; i++) {
    cum.push(
      cum[i - 1] +
        haversineMeters(coords[i - 1][1], coords[i - 1][0], coords[i][1], coords[i][0])
    );
  }
  return cum;
}

/** Walk arc-length along a route polyline (adapted from `better-dash` `dash_ui/gpx.py`). */
function sampleRouteAtDistance(
  coords: [number, number][],
  cumM: number[],
  distM: number
): { lat: number; lon: number; bearingDeg: number } {
  const total = cumM[cumM.length - 1] || 0;
  const target = Math.max(0, Math.min(total, distM));
  for (let i = 1; i < coords.length; i++) {
    if (cumM[i] >= target || i === coords.length - 1) {
      const segStart = cumM[i - 1];
      const segLen = Math.max(0.001, cumM[i] - segStart);
      const t = Math.max(0, Math.min(1, (target - segStart) / segLen));
      const aLon = coords[i - 1][0];
      const aLat = coords[i - 1][1];
      const bLon = coords[i][0];
      const bLat = coords[i][1];
      return {
        lat: aLat + (bLat - aLat) * t,
        lon: aLon + (bLon - aLon) * t,
        bearingDeg: initialBearingDeg(aLat, aLon, bLat, bLon),
      };
    }
  }
  return { lat: coords[0][1], lon: coords[0][0], bearingDeg: 0 };
}

function mapOsrmManeuver(type?: string, modifier?: string): { kind: TurnKind; verb: string } {
  const t = String(type || '').toLowerCase();
  const m = String(modifier || '').toLowerCase();
  if (t === 'arrive') return { kind: 'arrive', verb: 'Arrive' };
  if (t === 'roundabout' || t === 'rotary') return { kind: 'right', verb: 'Take roundabout' };
  if (m === 'uturn') return { kind: 'uturn', verb: 'U-Turn' };
  if (t === 'fork') {
    if (m.includes('left')) return { kind: 'slight-left', verb: 'Keep left at fork' };
    if (m.includes('right')) return { kind: 'slight-right', verb: 'Keep right at fork' };
  }
  if (m === 'slight left' || m === 'keep left') return { kind: 'slight-left', verb: 'Keep left' };
  if (m === 'slight right' || m === 'keep right') return { kind: 'slight-right', verb: 'Keep right' };
  if (m.includes('left')) return { kind: 'left', verb: 'Turn left' };
  if (m.includes('right')) return { kind: 'right', verb: 'Turn right' };
  return { kind: 'straight', verb: 'Continue' };
}

/**
 * Queries OSRM `driving` route with `steps=true` for named roads, forks,
 * roundabouts, and bridge/ramp cues. Falls back cleanly to existing foot/direct route.
 */
async function fetchRichOsrmRoute(
  originLat: number,
  originLon: number,
  destLat: number,
  destLon: number,
  signal?: AbortSignal
): Promise<RichRouteSummary> {
  const direct = buildDirectRoute(originLat, originLon, destLat, destLon);
  if (typeof navigator !== 'undefined' && !navigator.onLine) return direct;
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${originLon.toFixed(6)},${originLat.toFixed(6)};${destLon.toFixed(6)},${destLat.toFixed(6)}` +
      `?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = await res.json();
      const route = data?.routes?.[0];
      const coords = route?.geometry?.coordinates as [number, number][] | undefined;
      if (Array.isArray(coords) && coords.length >= 2) {
        const cumM = buildCumulativeMeters(coords);
        const rawSteps = route?.legs?.[0]?.steps;
        const steps: OSRMStepManeuver[] = [];
        if (Array.isArray(rawSteps)) {
          for (const s of rawSteps) {
            const loc = s?.maneuver?.location;
            if (!Array.isArray(loc) || loc.length < 2) continue;
            const { kind, verb } = mapOsrmManeuver(s?.maneuver?.type, s?.maneuver?.modifier);
            const roadName = String(s?.name || s?.ref || '').trim();
            const instruction =
              kind === 'arrive'
                ? 'Arrive'
                : roadName
                  ? `${verb} onto ${roadName}`
                  : verb;
            let bestIdx = 0;
            let bestD = Infinity;
            for (let i = 0; i < coords.length; i++) {
              const d = haversineMeters(loc[1], loc[0], coords[i][1], coords[i][0]);
              if (d < bestD) {
                bestD = d;
                bestIdx = i;
              }
            }
            if (kind === 'arrive' || s?.maneuver?.type !== 'depart') {
              steps.push({
                kind,
                instruction,
                roadName,
                location: [loc[0], loc[1]],
                cumDistM: cumM[bestIdx] ?? 0,
              });
            }
          }
        }
        return {
          coordinates: coords,
          distanceM: Number.isFinite(route.distance) ? Number(route.distance) : direct.distanceM,
          etaSeconds: Number.isFinite(route.duration) ? Math.max(15, Number(route.duration)) : direct.etaSeconds,
          source: 'osrm',
          steps: steps.length > 0 ? steps : undefined,
        };
      }
    }
  } catch {
    // Fall back to existing routeGuidanceService below
  }
  return fetchFootRouteWithFallback(originLat, originLon, destLat, destLon, signal);
}

/**
 * Local snap-to-route progress & next-turn cue with zero network latency.
 * Uses real OSRM `steps=true` maneuvers (with road names/forks/roundabouts) when available.
 */
function computeRouteProgress(
  route: RichRouteSummary | null,
  cumM: number[],
  rider: { lat: number; lon: number } | null
): RouteProgress | null {
  const coords = route?.coordinates;
  if (!coords || coords.length < 2 || cumM.length !== coords.length) return null;

  const totalM = Math.max(1, cumM[cumM.length - 1]);
  let closestIdx = 0;
  let offRouteM = 0;

  if (rider) {
    let bestD = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const d = haversineMeters(rider.lat, rider.lon, coords[i][1], coords[i][0]);
      if (d < bestD) {
        bestD = d;
        closestIdx = i;
      }
    }
    offRouteM = bestD;
  }

  const snapped = coords[closestIdx];
  const coveredM = cumM[closestIdx];
  const remainingM = Math.max(0, totalM - coveredM);
  const progressRatio = Math.max(0, Math.min(1, coveredM / totalM));

  if (remainingM <= ARRIVAL_RADIUS_M || closestIdx >= coords.length - 2) {
    return {
      snappedLat: snapped[1],
      snappedLon: snapped[0],
      offRouteM,
      closestIdx,
      remainingM,
      progressRatio,
      nextTurnKind: 'arrive',
      nextTurnLabel: 'Arrive',
      nextTurnDistM: remainingM,
      thenTurn: null,
    };
  }

  // Prefer real OSRM named maneuver steps when present
  if (route?.steps && route.steps.length > 0) {
    const upcoming = route.steps.filter((s) => s.cumDistM >= coveredM + 8);
    if (upcoming.length > 0) {
      const next = upcoming[0];
      const then = upcoming[1];
      return {
        snappedLat: snapped[1],
        snappedLon: snapped[0],
        offRouteM,
        closestIdx,
        remainingM,
        progressRatio,
        nextTurnKind: next.kind,
        nextTurnLabel: next.instruction,
        nextTurnDistM: Math.max(0, next.cumDistM - coveredM),
        thenTurn: then
          ? {
              kind: then.kind,
              label: then.instruction,
              distM: Math.max(0, then.cumDistM - coveredM),
            }
          : null,
      };
    }
  }

  let prevBearing = initialBearingDeg(
    coords[closestIdx][1],
    coords[closestIdx][0],
    coords[closestIdx + 1][1],
    coords[closestIdx + 1][0]
  );

  const maneuvers: TurnManeuver[] = [];
  for (let i = closestIdx + 1; i < coords.length - 1; i++) {
    const nextBearing = initialBearingDeg(
      coords[i][1],
      coords[i][0],
      coords[i + 1][1],
      coords[i + 1][0]
    );
    const delta = ((((nextBearing - prevBearing) % 360) + 540) % 360) - 180;
    const absDelta = Math.abs(delta);
    if (absDelta >= 28) {
      const distToTurn = Math.max(0, cumM[i] - coveredM);
      let kind: TurnKind;
      let label: string;
      if (absDelta >= 140) {
        kind = 'uturn';
        label = 'U-Turn';
      } else if (delta > 0) {
        kind = absDelta >= 60 ? 'right' : 'slight-right';
        label = absDelta >= 60 ? 'Turn Right' : 'Bear Right';
      } else {
        kind = absDelta >= 60 ? 'left' : 'slight-left';
        label = absDelta >= 60 ? 'Turn Left' : 'Bear Left';
      }
      maneuvers.push({ kind, label, distM: distToTurn });
      if (maneuvers.length >= 2) break;
    }
    prevBearing = nextBearing;
  }

  if (maneuvers.length > 0) {
    return {
      snappedLat: snapped[1],
      snappedLon: snapped[0],
      offRouteM,
      closestIdx,
      remainingM,
      progressRatio,
      nextTurnKind: maneuvers[0].kind,
      nextTurnLabel: maneuvers[0].label,
      nextTurnDistM: maneuvers[0].distM,
      thenTurn: maneuvers[1] || null,
    };
  }

  return {
    snappedLat: snapped[1],
    snappedLon: snapped[0],
    offRouteM,
    closestIdx,
    remainingM,
    progressRatio,
    nextTurnKind: 'straight',
    nextTurnLabel: 'Continue',
    nextTurnDistM: remainingM,
    thenTurn: null,
  };
}

function renderTurnArrow(kind: TurnKind) {
  switch (kind) {
    case 'left':
      return <CornerUpLeft size={32} color="#ffffff" strokeWidth={2.7} aria-hidden="true" />;
    case 'slight-left':
      return (
        <ArrowUp
          size={32}
          color="#ffffff"
          strokeWidth={2.7}
          style={{ transform: 'rotate(-35deg)' }}
          aria-hidden="true"
        />
      );
    case 'right':
      return <CornerUpRight size={32} color="#ffffff" strokeWidth={2.7} aria-hidden="true" />;
    case 'slight-right':
      return (
        <ArrowUp
          size={32}
          color="#ffffff"
          strokeWidth={2.7}
          style={{ transform: 'rotate(35deg)' }}
          aria-hidden="true"
        />
      );
    case 'uturn':
      return <RotateCcw size={30} color="#ffffff" strokeWidth={2.7} aria-hidden="true" />;
    case 'arrive':
      return <Flag size={30} color="#4ade80" strokeWidth={2.7} aria-hidden="true" />;
    default:
      return <ArrowUp size={32} color="#ffffff" strokeWidth={2.7} aria-hidden="true" />;
  }
}

export const BetterDashV2Page: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const ownerProfile = useMemo(
    () => (user ? storageService.getOwnerProfileByUserId(user.id, user.email) : null),
    [user]
  );

  const baseCoords = useMemo(() => {
    if (
      ownerProfile?.latitude != null &&
      ownerProfile?.longitude != null &&
      Number.isFinite(ownerProfile.latitude) &&
      Number.isFinite(ownerProfile.longitude) &&
      Math.abs(ownerProfile.latitude) > 0.001
    ) {
      return { lat: ownerProfile.latitude, lon: ownerProfile.longitude };
    }
    // Reference fallback for Palangi if profile has no saved coordinates
    return { lat: 16.7706, lon: 81.6979 };
  }, [ownerProfile?.latitude, ownerProfile?.longitude]);

  const baseLabel = useMemo(
    () =>
      ownerProfile?.streetOrLocality?.trim() ||
      ownerProfile?.city?.trim() ||
      ownerProfile?.mandalOrMunicipality?.trim() ||
      'Palangi',
    [ownerProfile]
  );

  // Dash state
  const [basemap, setBasemap] = useState<BasemapMode>('satellite');
  const [navUiMode, setNavUiMode] = useState<NavUiMode>('auto');
  const [courseUp, setCourseUp] = useState<boolean>(false);
  const [showBackTransition, setShowBackTransition] = useState<boolean>(false);
  const [travelMemories, setTravelMemories] = useState<TravelMemory[]>(() => travelMemoryService.getAll());
  const [selectedMemory, setSelectedMemory] = useState<TravelMemory | null>(null);
  const [showPlacesModal, setShowPlacesModal] = useState<boolean>(false);
  const [arrivalPhotoDataUrl, setArrivalPhotoDataUrl] = useState<string | null>(null);
  const memoryMarkersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    void travelMemoryService.pullFromFirestore().then((items) => {
      if (items.length > 0) setTravelMemories(items);
    });
  }, []);
  const [followMode, setFollowMode] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(IDLE_ZOOM);
  const [gpsMode, setGpsMode] = useState<'live' | 'sim'>('live');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [overviewMode, setOverviewMode] = useState<boolean>(false);

  // Google Maps-style Search Bar state
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const lastSpokenCueRef = useRef<string>('');
  const nativeVoiceRef = useRef<{ index: number; lang: string } | null>(null);
  const mountedRef = useRef<boolean>(true);
  useEffect(() => {
    mountedRef.current = true;
    if (Capacitor.isNativePlatform()) {
      void TextToSpeech.getSupportedVoices()
        .then(({ voices }) => {
          if (!mountedRef.current || !voices?.length) return;
          const isFemale = (name: string) =>
            /female|gb.*f|sfg|fis|gba|gbc|gbd|neerja|veena|samantha/i.test(name);
          const gbFemaleIdx = voices.findIndex(
            (v) => v.lang.toLowerCase().startsWith('en-gb') && isFemale(v.name)
          );
          const gbIdx = voices.findIndex((v) => v.lang.toLowerCase().startsWith('en-gb'));
          const inIdx = voices.findIndex((v) => v.lang.toLowerCase().startsWith('en-in'));
          const usIdx = voices.findIndex((v) => v.lang.toLowerCase().startsWith('en-us'));
          const chosenIdx =
            gbFemaleIdx >= 0 ? gbFemaleIdx : gbIdx >= 0 ? gbIdx : inIdx >= 0 ? inIdx : usIdx;
          if (chosenIdx >= 0) {
            nativeVoiceRef.current = { index: chosenIdx, lang: voices[chosenIdx].lang };
          }
        })
        .catch(() => undefined);
    }
    return () => {
      mountedRef.current = false;
      try {
        if (Capacitor.isNativePlatform()) {
          void TextToSpeech.stop().catch(() => undefined);
        }
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore speech cleanup failures
      }
    };
  }, []);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [riderFix, setRiderFix] = useState<LiveFix | null>(null);
  const [compassDeg, setCompassDeg] = useState<number | null>(null);
  const [travelledM, setTravelledM] = useState<number>(0);
  const [maxFromBaseM, setMaxFromBaseM] = useState<number>(0);
  const [trail, setTrail] = useState<Array<{ lat: number; lon: number }>>([]);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [sessionStartMs, setSessionStartMs] = useState<number | null>(null);

  // Nearby destinations & cached OSRM route
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [, setNearbyLoading] = useState<boolean>(false);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [activeRoute, setActiveRoute] = useState<RichRouteSummary | null>(null);
  const [arrivalModal, setArrivalModal] = useState<ArrivalSummary | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const styleReadyRef = useRef<boolean>(false);
  const programmaticRef = useRef<boolean>(false);
  const riderMarkerRef = useRef<maplibregl.Marker | null>(null);
  const baseMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const watchIdRef = useRef<string | number | null>(null);
  const lastLiveRef = useRef<LiveFix | null>(null);
  const lastTrailRef = useRef<{ lat: number; lon: number } | null>(null);
  const simDistRef = useRef<number>(0);
  const hasArrivedRef = useRef<boolean>(false);
  const lastRefetchOriginRef = useRef<{ lat: number; lon: number } | null>(null);
  const firstBasemapEffectRef = useRef<boolean>(true);

  // Precompute cumulative arc-length once per route change (zero per-tick overhead)
  const routeCumM = useMemo(
    () => (activeRoute?.coordinates ? buildCumulativeMeters(activeRoute.coordinates) : []),
    [activeRoute]
  );

  // Instant local route progress (NO network calls per GPS tick!)
  const progress = useMemo(
    () =>
      computeRouteProgress(
        activeRoute,
        routeCumM,
        riderFix ? { lat: riderFix.lat, lon: riderFix.lon } : baseCoords
      ),
    [activeRoute, routeCumM, riderFix?.lat, riderFix?.lon, baseCoords]
  );

  // Load nearby 5 km places once per base village
  useEffect(() => {
    const controller = new AbortController();
    setNearbyLoading(true);
    void fetchNearbyPlaces(
      baseCoords.lat,
      baseCoords.lon,
      DEFAULT_DISCOVERY_RADIUS_M,
      controller.signal,
      baseLabel,
      ownerProfile?.state,
      ownerProfile?.district
    ).then((res) => {
      if (controller.signal.aborted) return;
      setNearbyPlaces(res.places);
      setNearbyLoading(false);
    });
    return () => controller.abort();
  }, [baseCoords.lat, baseCoords.lon, baseLabel, ownerProfile?.state, ownerProfile?.district]);

  // Stop live GPS watch cleanly
  const stopWatch = useCallback(async () => {
    const id = watchIdRef.current;
    watchIdRef.current = null;
    if (id === null) return;
    try {
      if (Capacitor.isNativePlatform() && typeof id === 'string') {
        await Geolocation.clearWatch({ id });
      } else if (typeof navigator !== 'undefined' && navigator.geolocation && typeof id === 'number') {
        navigator.geolocation.clearWatch(id);
      }
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  // Speak concise Android Auto turn cues using native Android TTS on Capacitor,
  // falling back to Web Speech API on desktop/web browsers.
  const speakCue = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === 'undefined') return;
      if (Capacitor.isNativePlatform()) {
        void (async () => {
          try {
            await TextToSpeech.stop().catch(() => undefined);
            const picked = nativeVoiceRef.current;
            await TextToSpeech.speak({
              text,
              lang: picked?.lang ?? 'en-GB',
              voice: picked?.index,
              rate: 0.96,
              pitch: 1.05,
              volume: 1.0,
              category: 'ambient',
            });
          } catch {
            try {
              await TextToSpeech.speak({
                text,
                lang: 'en-IN',
                rate: 0.96,
                pitch: 1.05,
                volume: 1.0,
              });
            } catch {
              try {
                await TextToSpeech.speak({
                  text,
                  lang: 'en-US',
                  rate: 0.96,
                  pitch: 1.05,
                  volume: 1.0,
                });
              } catch {
                // Ignore if device has no TTS engine installed
              }
            }
          }
        })();
        return;
      }
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const preferredNames = [
          'google uk english female',
          'veena',
          'microsoft neerja',
          'samantha',
          'microsoft aria',
          'microsoft jenny',
          'karen',
          'moira',
          'tessa',
          'female',
        ];
        const chosen =
          preferredNames
            .map((name) => voices.find((v) => v.name.toLowerCase().includes(name)))
            .find(Boolean) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en-'));
        if (chosen) {
          u.voice = chosen;
          u.lang = chosen.lang;
        } else {
          u.lang = 'en-IN';
        }
        u.rate = 0.96;
        u.pitch = 1.05;
        window.speechSynthesis.speak(u);
      } catch {
        // Ignore speech synthesis errors on restricted devices
      }
    },
    [voiceEnabled]
  );

  // Finish trip and display persistent clickable Destination Reached modal
  const triggerArrival = useCallback(
    async (destName: string) => {
      if (hasArrivedRef.current) return;
      hasArrivedRef.current = true;
      await stopWatch();
      setIsTracking(false);
      const ended = Date.now();
      const started = sessionStartMs ?? ended;
      try {
        navigator.vibrate?.([180, 90, 240]);
      } catch {
        // Ignore vibrate unavailability
      }
      setArrivalModal({
        destinationName: destName,
        durationSec: Math.max(elapsedSec, Math.floor((ended - started) / 1000)),
        travelledM,
        maxFromBaseM,
      });
      speakCue(`You have arrived at ${destName}.`);
    },
    [stopWatch, sessionStartMs, elapsedSec, travelledM, maxFromBaseM, speakCue]
  );

  // Accept a fresh GPS fix (zero-cache real-time updates)
  const handleFix = useCallback(
    (next: LiveFix) => {
      if (!validateGpsCoordinate(next.lat, next.lon).valid) return;
      const prev = lastLiveRef.current;
      if (
        prev &&
        !isPlausibleMovement(
          { lat: prev.lat, lon: prev.lon, timestampMs: prev.timestampMs },
          { lat: next.lat, lon: next.lon, timestampMs: next.timestampMs },
          180
        )
      ) {
        return;
      }

      lastLiveRef.current = next;
      setRiderFix(next);
      setGpsError(null);

      // Smooth trail accumulation (1.5 m step for accurate GPS <= 15 m)
      const prevTrail = lastTrailRef.current;
      if (!prevTrail) {
        lastTrailRef.current = { lat: next.lat, lon: next.lon };
        setTrail([{ lat: next.lat, lon: next.lon }]);
      } else {
        const stepM = haversineMeters(prevTrail.lat, prevTrail.lon, next.lat, next.lon);
        const minStep = next.accuracyM != null && next.accuracyM <= 15 ? 1.5 : 3;
        if (stepM >= minStep) {
          lastTrailRef.current = { lat: next.lat, lon: next.lon };
          setTrail((pts) => (pts.length > 600 ? [...pts.slice(-599), { lat: next.lat, lon: next.lon }] : [...pts, { lat: next.lat, lon: next.lon }]));
          setTravelledM((d) => d + stepM);
        }
      }

      const dBase = haversineMeters(baseCoords.lat, baseCoords.lon, next.lat, next.lon);
      setMaxFromBaseM((m) => Math.max(m, dBase));
    },
    [baseCoords.lat, baseCoords.lon]
  );

  // Start zero-cache live GPS watch (`maximumAge: 0`)
  const startLiveWatch = useCallback(async () => {
    await stopWatch();
    if (Capacitor.isNativePlatform()) {
      try {
        const id = await Geolocation.watchPosition(
          { enableHighAccuracy: true, timeout: 8_000, maximumAge: 0 },
          (pos, err) => {
            if (err) {
              setGpsError(err.message || 'Waiting for GPS fix…');
              return;
            }
            if (!pos) return;
            const c = pos.coords;
            const speedKmh = typeof c.speed === 'number' && Number.isFinite(c.speed) && c.speed >= 0 ? c.speed * 3.6 : 0;
            const prev = lastLiveRef.current;
            let bearing = typeof c.heading === 'number' && Number.isFinite(c.heading) && c.heading >= 0 && speedKmh >= 1.8
              ? c.heading
              : prev?.bearingDeg ?? 0;
            if (speedKmh < 1.8 && prev && haversineMeters(prev.lat, prev.lon, c.latitude, c.longitude) >= 2) {
              bearing = initialBearingDeg(prev.lat, prev.lon, c.latitude, c.longitude);
            }
            handleFix({
              lat: c.latitude,
              lon: c.longitude,
              speedKmh,
              bearingDeg: bearing,
              accuracyM: typeof c.accuracy === 'number' ? c.accuracy : undefined,
              timestampMs: pos.timestamp || Date.now(),
            });
          }
        );
        watchIdRef.current = id;
      } catch (e: unknown) {
        setGpsError(e instanceof Error ? e.message : 'Unable to start native GPS');
      }
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation unsupported in this browser.');
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const c = pos.coords;
        const speedKmh = typeof c.speed === 'number' && Number.isFinite(c.speed) && c.speed >= 0 ? c.speed * 3.6 : 0;
        const prev = lastLiveRef.current;
        let bearing = typeof c.heading === 'number' && Number.isFinite(c.heading) && c.heading >= 0 && speedKmh >= 1.8
          ? c.heading
          : prev?.bearingDeg ?? 0;
        if (speedKmh < 1.8 && prev && haversineMeters(prev.lat, prev.lon, c.latitude, c.longitude) >= 2) {
          bearing = initialBearingDeg(prev.lat, prev.lon, c.latitude, c.longitude);
        }
        handleFix({
          lat: c.latitude,
          lon: c.longitude,
          speedKmh,
          bearingDeg: bearing,
          accuracyM: typeof c.accuracy === 'number' ? c.accuracy : undefined,
          timestampMs: pos.timestamp || Date.now(),
        });
      },
      (err) => {
        setGpsError(err.code === 1 ? 'Location permission denied.' : err.message || 'Waiting for GPS…');
      },
      { enableHighAccuracy: true, timeout: 8_000, maximumAge: 0 }
    );
    watchIdRef.current = id;
  }, [stopWatch, handleFix]);

  // Manage live GPS vs smooth BetterDash arc-length simulator
  useEffect(() => {
    if (!isTracking) {
      void stopWatch();
      return;
    }
    if (gpsMode === 'live') {
      void startLiveWatch();
      return () => {
        void stopWatch();
      };
    }

    // Arc-length simulator (adapted from better-dash `dash_ui/gpx.py` bike avatar walker)
    const timer = window.setInterval(() => {
      const coords = activeRoute?.coordinates;
      if (coords && coords.length >= 2 && routeCumM.length === coords.length) {
        simDistRef.current += 10; // ~45 km/h smooth demo pace (10 m / 0.8 s)
        const pt = sampleRouteAtDistance(coords, routeCumM, simDistRef.current);
        handleFix({
          lat: pt.lat,
          lon: pt.lon,
          speedKmh: 32,
          bearingDeg: pt.bearingDeg,
          accuracyM: 4,
          timestampMs: Date.now(),
        });
      } else {
        simDistRef.current += 10;
        const dLat = (simDistRef.current * 0.7) / 111_320;
        const dLon = (simDistRef.current * 0.7) / (111_320 * Math.cos((baseCoords.lat * Math.PI) / 180));
        handleFix({
          lat: baseCoords.lat + dLat,
          lon: baseCoords.lon + dLon,
          speedKmh: 28,
          bearingDeg: 45,
          accuracyM: 4,
          timestampMs: Date.now(),
        });
      }
    }, 800);
    return () => window.clearInterval(timer);
  }, [isTracking, gpsMode, activeRoute, routeCumM, baseCoords.lat, baseCoords.lon, startLiveWatch, stopWatch, handleFix]);

  // Device compass heading
  useEffect(() => {
    if (!isTracking || typeof window === 'undefined') {
      setCompassDeg(null);
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      const wk = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof wk === 'number' && Number.isFinite(wk)) setCompassDeg((wk + 360) % 360);
      else if (e.absolute && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        setCompassDeg((360 - e.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrient, true);
      window.removeEventListener('deviceorientation', onOrient, true);
    };
  }, [isTracking]);

  // 1-second duration timer (ticks cleanly with zero lag)
  useEffect(() => {
    if (!isTracking || sessionStartMs == null) return;
    const t = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - sessionStartMs) / 1000));
    }, 500);
    return () => window.clearInterval(t);
  }, [isTracking, sessionStartMs]);

  // Fetch OSRM route ONCE when destination changes (never on every GPS tick!)
  const fetchRouteForPlace = useCallback(
    async (place: NearbyPlace, origin: { lat: number; lon: number }, signal?: AbortSignal) => {
      lastRefetchOriginRef.current = origin;
      const direct = buildDirectRoute(origin.lat, origin.lon, place.lat, place.lon);
      setActiveRoute((prev) => prev || direct);
      const summary = await fetchRichOsrmRoute(
        origin.lat,
        origin.lon,
        place.lat,
        place.lon,
        signal
      );
      if (!signal?.aborted) setActiveRoute(summary);
    },
    []
  );

  useEffect(() => {
    if (!selectedPlace) {
      setActiveRoute(null);
      return;
    }
    const controller = new AbortController();
    const origin = lastLiveRef.current
      ? { lat: lastLiveRef.current.lat, lon: lastLiveRef.current.lon }
      : baseCoords;
    void fetchRouteForPlace(selectedPlace, origin, controller.signal);
    return () => controller.abort();
  }, [selectedPlace?.id, baseCoords.lat, baseCoords.lon, fetchRouteForPlace]);

  // Re-fetch OSRM ONLY if rider goes genuinely off-route (> 40 m)
  useEffect(() => {
    if (!isTracking || !selectedPlace || !riderFix || !progress) return;
    if (progress.offRouteM <= OFF_ROUTE_REFETCH_M) return;
    const lastOrigin = lastRefetchOriginRef.current;
    if (
      lastOrigin &&
      haversineMeters(lastOrigin.lat, lastOrigin.lon, riderFix.lat, riderFix.lon) < 35
    ) {
      return;
    }
    const controller = new AbortController();
    void fetchRouteForPlace(selectedPlace, { lat: riderFix.lat, lon: riderFix.lon }, controller.signal);
    return () => controller.abort();
  }, [isTracking, selectedPlace, riderFix?.lat, riderFix?.lon, progress?.offRouteM, fetchRouteForPlace]);

  // Automatic Destination Reached detection (stops GPS + opens persistent modal)
  useEffect(() => {
    if (!isTracking || !selectedPlace || !riderFix || hasArrivedRef.current) return;
    const directM = haversineMeters(riderFix.lat, riderFix.lon, selectedPlace.lat, selectedPlace.lon);
    const roadM = progress?.remainingM ?? directM;
    if (directM <= ARRIVAL_RADIUS_M || (activeRoute && roadM <= ARRIVAL_RADIUS_M)) {
      void triggerArrival(selectedPlace.name);
    }
  }, [isTracking, selectedPlace, riderFix, progress?.remainingM, activeRoute, triggerArrival]);

  // Sync GeoJSON layers (route + trail) onto MapLibre
  const syncLayers = useCallback(
    (map: maplibregl.Map) => {
      if (!styleReadyRef.current) return;
      const routeData: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: activeRoute?.coordinates?.length
          ? [
              {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: activeRoute.coordinates },
              },
            ]
          : [],
      };
      const trailData: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features:
          trail.length >= 2
            ? [
                {
                  type: 'Feature',
                  properties: {},
                  geometry: { type: 'LineString', coordinates: trail.map((p) => [p.lon, p.lat]) },
                },
              ]
            : [],
      };

      const routeSrc = map.getSource('bd-route') as maplibregl.GeoJSONSource | undefined;
      if (routeSrc) routeSrc.setData(routeData);
      else {
        map.addSource('bd-route', { type: 'geojson', data: routeData });
        map.addLayer({
          id: 'bd-route-casing',
          type: 'line',
          source: 'bd-route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#0b0c0e', 'line-width': 10, 'line-opacity': 0.85 },
        });
        map.addLayer({
          id: 'bd-route-line',
          type: 'line',
          source: 'bd-route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#ff7900', 'line-width': 6 },
        });
      }

      const trailSrc = map.getSource('bd-trail') as maplibregl.GeoJSONSource | undefined;
      if (trailSrc) trailSrc.setData(trailData);
      else {
        map.addSource('bd-trail', { type: 'geojson', data: trailData });
        map.addLayer({
          id: 'bd-trail-line',
          type: 'line',
          source: 'bd-trail',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#38bdf8', 'line-width': 4, 'line-opacity': 0.9 },
        });
      }
    },
    [activeRoute, trail]
  );

  // Initialize MapLibre once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: SATELLITE_HYBRID_STYLE,
      center: [baseCoords.lon, baseCoords.lat],
      zoom: IDLE_ZOOM,
      pitch: 30,
      minZoom: 3.5,
      maxZoom: 17,
      attributionControl: false,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    mapRef.current = map;

    const baseEl = document.createElement('div');
    baseEl.className = 'bd-base-marker';
    baseEl.innerHTML = `<div class="bd-base-dot"></div><div class="bd-base-tag">${baseLabel}</div>`;
    baseMarkerRef.current = new maplibregl.Marker({ element: baseEl, anchor: 'center' })
      .setLngLat([baseCoords.lon, baseCoords.lat])
      .addTo(map);

    const destEl = document.createElement('div');
    destEl.className = 'bd-dest-marker';
    destEl.innerHTML = `<div class="bd-dest-dot"></div><div class="bd-dest-tag">Destination</div>`;
    destEl.style.display = 'none';
    destMarkerRef.current = new maplibregl.Marker({ element: destEl, anchor: 'center' })
      .setLngLat([baseCoords.lon, baseCoords.lat])
      .addTo(map);

    const riderEl = document.createElement('div');
    riderEl.className = 'bd-rider-puck';
    riderEl.innerHTML = `<div class="bd-rider-puck-cone"></div><div class="bd-rider-puck-dot"></div>`;
    riderEl.style.display = 'none';
    riderMarkerRef.current = new maplibregl.Marker({
      element: riderEl,
      rotationAlignment: 'map',
      pitchAlignment: 'map',
    })
      .setLngLat([baseCoords.lon, baseCoords.lat])
      .addTo(map);

    map.on('style.load', () => {
      styleReadyRef.current = true;
      syncLayersRef.current(map);
    });
    map.on('dragstart', () => {
      if (!programmaticRef.current) setFollowMode(false);
    });
    map.on('zoomend', () => {
      if (!programmaticRef.current) setZoom(Math.round(map.getZoom() * 10) / 10);
    });

    return () => {
      styleReadyRef.current = false;
      baseMarkerRef.current?.remove();
      destMarkerRef.current?.remove();
      riderMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch basemap cleanly (skip initial mount; diff:false avoids MapLibre style-diff warning)
  useEffect(() => {
    if (firstBasemapEffectRef.current) {
      firstBasemapEffectRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    styleReadyRef.current = false;
    map.setMaxZoom(basemap === 'satellite' ? 17 : 20);
    if (basemap === 'satellite' && map.getZoom() > 17) {
      map.setZoom(17);
      setZoom(17);
    }
    map.setStyle(
      basemap === 'satellite'
        ? SATELLITE_HYBRID_STYLE
        : APPLE_DARK_STYLE,
      { diff: false }
    );
  }, [basemap]);

  // Keep layers & markers in sync
  const syncLayersRef = useRef(syncLayers);
  useEffect(() => {
    syncLayersRef.current = syncLayers;
  }, [syncLayers]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && styleReadyRef.current) syncLayers(map);
  }, [activeRoute, trail, syncLayers]);

  useEffect(() => {
    const dm = destMarkerRef.current;
    if (dm && selectedPlace) {
      dm.setLngLat([selectedPlace.lon, selectedPlace.lat]);
      const tag = dm.getElement().querySelector('.bd-dest-tag');
      if (tag) tag.textContent = selectedPlace.name;
      dm.getElement().style.display = 'flex';
    } else if (dm) {
      dm.getElement().style.display = 'none';
    }
  }, [selectedPlace]);

  useEffect(() => {
    const rm = riderMarkerRef.current;
    if (rm && riderFix) {
      rm.setLngLat([riderFix.lon, riderFix.lat]);
      rm.setRotation(riderFix.bearingDeg || compassDeg || 0);
      rm.getElement().style.display = 'block';
    } else if (rm) {
      rm.getElement().style.display = 'none';
    }
  }, [riderFix, compassDeg]);

  // Render saved trip memory photo pins on the map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    memoryMarkersRef.current.forEach((m) => m.remove());
    memoryMarkersRef.current = travelMemories.map((mem) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'bd-memory-pin';
      el.title = `${mem.placeName} — ${new Date(mem.dateIso).toLocaleDateString()}`;
      el.setAttribute('aria-label', `View photo memory at ${mem.placeName}`);
      el.textContent = '📷';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelectedMemory(mem);
      });
      return new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([mem.lon, mem.lat])
        .addTo(map);
    });
    return () => {
      memoryMarkersRef.current.forEach((m) => m.remove());
      memoryMarkersRef.current = [];
    };
  }, [travelMemories]);

  // Debounced Google Maps-style place search (NEVER fires on GPS ticks or when closed)
  useEffect(() => {
    const q = searchQuery.trim();
    if (!searchOpen || q.length < 2) {
      setSearchResults([]);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    const originLat = lastLiveRef.current?.lat ?? baseCoords.lat;
    const originLon = lastLiveRef.current?.lon ?? baseCoords.lon;
    const qLower = q.toLowerCase();

    // Instant local matches from already-loaded nearby places
    const localMatches: SearchResultItem[] = nearbyPlaces
      .filter((p) => p.name.toLowerCase().includes(qLower))
      .slice(0, 4)
      .map((p) => ({
        id: `local:${p.id}`,
        name: p.name,
        subtitle: `${p.category} • nearby`,
        lat: p.lat,
        lon: p.lon,
        distanceM: haversineMeters(originLat, originLon, p.lat, p.lon),
        bearingDeg: initialBearingDeg(originLat, originLon, p.lat, p.lon),
        category: p.category,
      }));
    if (localMatches.length > 0) {
      setSearchResults(localMatches);
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      const merged: SearchResultItem[] = [...localMatches];
      const seenNames = new Set(localMatches.map((m) => m.name.toLowerCase().trim()));
      const seenCoords = new Set(localMatches.map((m) => `${m.lat.toFixed(2)},${m.lon.toFixed(2)}`));

      const pushItem = (item: SearchResultItem) => {
        const normName = item.name.toLowerCase().trim();
        const coordKey = `${item.lat.toFixed(2)},${item.lon.toFixed(2)}`;
        if (seenNames.has(normName) || (seenCoords.has(coordKey) && normName.includes(qLower))) {
          return;
        }
        seenNames.add(normName);
        seenCoords.add(coordKey);
        merged.push(item);
      };

      // Primary: Photon forward geocoding biased to base/current location
      try {
        const url =
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}` +
          `&lat=${originLat.toFixed(4)}&lon=${originLon.toFixed(4)}&limit=6`;
        const res = await fetch(url, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const features = Array.isArray(data?.features) ? data.features : [];
          for (const f of features) {
            const coords = f?.geometry?.coordinates;
            const props = f?.properties || {};
            const name = typeof props.name === 'string' ? props.name.trim() : '';
            if (!name || !Array.isArray(coords) || coords.length < 2) continue;
            const lon = Number(coords[0]);
            const lat = Number(coords[1]);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
            const subParts = [props.district || props.city || props.county, props.state]
              .filter(Boolean)
              .map(String);
            pushItem({
              id: `photon-search:${props.osm_type || 'N'}:${props.osm_id || `${lat.toFixed(4)},${lon.toFixed(4)}`}`,
              name,
              subtitle: subParts.join(', ') || String(props.osm_value || 'place').replace(/_/g, ' '),
              lat,
              lon,
              distanceM: haversineMeters(originLat, originLon, lat, lon),
              bearingDeg: initialBearingDeg(originLat, originLon, lat, lon),
              category: String(props.osm_value || 'place').replace(/_/g, ' '),
            });
          }
        }
      } catch {
        // Fall through to Nominatim fallback below
      }

      // Fallback: OpenStreetMap Nominatim if Photon returned nothing
      if (merged.length < 2 && !controller.signal.aborted) {
        try {
          const nUrl =
            `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(q)}`;
          const nRes = await fetch(nUrl, { signal: controller.signal });
          if (nRes.ok) {
            const rows = await nRes.json();
            if (Array.isArray(rows)) {
              for (const r of rows) {
                const lat = Number(r?.lat);
                const lon = Number(r?.lon);
                const rawName = String(r?.name || r?.display_name?.split(',')[0] || '').trim();
                if (!rawName || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
                const displayParts = String(r?.display_name || '')
                  .split(',')
                  .slice(1, 3)
                  .map((s) => s.trim())
                  .filter(Boolean);
                pushItem({
                  id: `nom:${r.place_id || `${lat.toFixed(4)},${lon.toFixed(4)}`}`,
                  name: rawName,
                  subtitle: displayParts.join(', ') || String(r?.type || 'place').replace(/_/g, ' '),
                  lat,
                  lon,
                  distanceM: haversineMeters(originLat, originLon, lat, lon),
                  bearingDeg: initialBearingDeg(originLat, originLon, lat, lon),
                  category: String(r?.type || 'place').replace(/_/g, ' '),
                });
              }
            }
          }
        } catch {
          // Ignore network error; report below if still empty
        }
      }

      if (controller.signal.aborted || !mountedRef.current) return;
      merged.sort((a, b) => a.distanceM - b.distanceM);
      setSearchResults(merged.slice(0, 6));
      setSearchLoading(false);
      setSearchError(merged.length === 0 ? 'No matching locations found. Try a village or city name.' : null);
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchOpen, searchQuery, baseCoords.lat, baseCoords.lon, nearbyPlaces]);

  useEffect(() => {
    if (!isTracking || navUiMode !== 'auto' || !progress || !selectedPlace) return;
    if (progress.nextTurnKind === 'straight') return;
    let bucketKey = '';
    let text = '';
    if (progress.nextTurnKind === 'arrive' && progress.nextTurnDistM <= 80) {
      bucketKey = `arrive:${selectedPlace.id}`;
      text = `Approaching ${selectedPlace.name}`;
    } else if (progress.nextTurnDistM <= 40) {
      bucketKey = `now:${progress.nextTurnLabel}:${progress.closestIdx}`;
      text = `${progress.nextTurnLabel} now`;
    } else if (progress.nextTurnDistM <= 160 && progress.nextTurnDistM > 80) {
      bucketKey = `soon:${progress.nextTurnLabel}`;
      text = `In ${Math.round(progress.nextTurnDistM / 10) * 10} meters, ${progress.nextTurnLabel}`;
    }
    if (bucketKey && lastSpokenCueRef.current !== bucketKey) {
      lastSpokenCueRef.current = bucketKey;
      speakCue(text);
    }
  }, [isTracking, navUiMode, progress, selectedPlace, speakCue]);

  // Dedicated route overview effect (fits full route once without GPS ticks interrupting it)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !overviewMode || !activeRoute?.coordinates?.length) return;
    const bounds = new maplibregl.LngLatBounds();
    for (const c of activeRoute.coordinates) bounds.extend(c);
    programmaticRef.current = true;
    map.fitBounds(bounds, {
      padding: { top: 155, bottom: 145, left: 56, right: 76 },
      pitch: 0,
      bearing: 0,
      maxZoom: 16,
      duration: 420,
    });
    const t = window.setTimeout(() => {
      programmaticRef.current = false;
    }, 460);
    return () => window.clearTimeout(t);
  }, [overviewMode, activeRoute?.coordinates?.length, selectedPlace?.id]);

  // Fast, crisp camera follow (260 ms linear — Android Auto 3D course-up or Tripper TFT)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || overviewMode || !followMode) return;
    const center = riderFix
      ? ([riderFix.lon, riderFix.lat] as [number, number])
      : ([baseCoords.lon, baseCoords.lat] as [number, number]);
    const useCourseUp = courseUp || (navUiMode === 'auto' && isTracking);
    const targetBearing = useCourseUp
      ? shortestAngle(map.getBearing(), riderFix?.bearingDeg ?? compassDeg ?? 0)
      : shortestAngle(map.getBearing(), 0);
    programmaticRef.current = true;
    map.easeTo({
      center,
      zoom:
        navUiMode === 'auto' && isTracking
          ? Math.max(zoom, 16.4)
          : isTracking
            ? Math.max(zoom, RIDING_ZOOM)
            : zoom,
      bearing: targetBearing,
      pitch: navUiMode === 'auto' && isTracking ? 62 : useCourseUp ? 55 : isTracking ? 45 : 28,
      padding:
        navUiMode === 'auto' && isTracking
          ? { top: 110, bottom: 260, left: 0, right: 0 }
          : { top: 0, bottom: 0, left: 0, right: 0 },
      duration: isTracking ? 260 : 380,
      easing: isTracking ? (t) => t : (t) => t * (2 - t),
    });
    const t = window.setTimeout(() => {
      programmaticRef.current = false;
    }, isTracking ? 300 : 420);
    return () => window.clearTimeout(t);
  }, [followMode, overviewMode, navUiMode, courseUp, isTracking, zoom, riderFix?.lat, riderFix?.lon, riderFix?.bearingDeg, compassDeg, baseCoords.lat, baseCoords.lon]);

  // Actions
  const handleStart = () => {
    setArrivalModal(null);
    hasArrivedRef.current = false;
    simDistRef.current = 0;
    lastTrailRef.current = null;
    setTrail([]);
    setTravelledM(0);
    setMaxFromBaseM(0);
    setElapsedSec(0);
    setSessionStartMs(Date.now());
    setIsTracking(true);
    setFollowMode(true);
    setZoom(RIDING_ZOOM);
  };

  const handleStop = async () => {
    await stopWatch();
    setIsTracking(false);
  };

  const handleSelectDestination = (place: NearbyPlace, activateAuto = false) => {
    setSelectedPlace(place);
    setArrivalModal(null);
    hasArrivedRef.current = false;
    lastSpokenCueRef.current = '';
    simDistRef.current = 0;
    setOverviewMode(false);
    setSearchOpen(false);
    setFollowMode(true);
    if (activateAuto) {
      setBasemap('roads');
      setGpsMode('live');
      setNavUiMode('auto');
      setCourseUp(true);
      setZoom(17.5);
      speakCue(`Starting navigation to ${place.name}`);
    } else {
      setZoom(RIDING_ZOOM);
    }
    if (!isTracking) {
      handleStart();
    }
  };

  const handleNavigateFromSearch = (item: SearchResultItem) => {
    const place: NearbyPlace = {
      id: item.id,
      name: item.name,
      lat: item.lat,
      lon: item.lon,
      distanceM: item.distanceM,
      bearingDeg: item.bearingDeg,
      quadrant: bearingToQuadrant(item.bearingDeg),
      category: item.category,
    };
    setSearchQuery('');
    setSearchResults([]);
    handleSelectDestination(place, true);
  };

  const handleReset = async () => {
    await stopWatch();
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore speech cleanup
    }
    setIsTracking(false);
    setSelectedPlace(null);
    setActiveRoute(null);
    setArrivalModal(null);
    hasArrivedRef.current = false;
    lastSpokenCueRef.current = '';
    simDistRef.current = 0;
    lastLiveRef.current = null;
    lastTrailRef.current = null;
    setRiderFix(null);
    setTrail([]);
    setTravelledM(0);
    setMaxFromBaseM(0);
    setElapsedSec(0);
    setSessionStartMs(null);
    setCourseUp(false);
    setOverviewMode(false);
    setNavUiMode('auto');
    setSearchQuery('');
    setSearchResults([]);
    setSearchOpen(false);
    setFollowMode(true);
    setZoom(IDLE_ZOOM);
  };

  // Circular Tripper progress ring geometry
  const ringR = 230;
  const ringCirc = 2 * Math.PI * ringR;
  const dashOffset = ringCirc * (1 - (progress?.progressRatio ?? 0));
  // Scale bar step removed for clean portrait layout
  const etaSeconds =
    progress && riderFix && riderFix.speedKmh > 3
      ? Math.round(progress.remainingM / (riderFix.speedKmh / 3.6))
      : activeRoute && progress
        ? Math.round((activeRoute.etaSeconds * progress.remainingM) / Math.max(1, activeRoute.distanceM))
        : 0;
  const arrivalClock =
    selectedPlace && etaSeconds > 0
      ? new Date(Date.now() + etaSeconds * 1000).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })
      : null;

  return (
    <main className="bd-page" aria-label="Better Dash Tripper TFT and Android Auto Navigation">
      <div ref={mapContainerRef} className="bd-map-layer" />

      {/* Circular Tripper TFT Progress Ring Overlay (hidden in Android Auto Car Mode) */}
      {navUiMode === 'tripper' && (
        <div className="bd-tripper-ring-wrap" aria-hidden="true">
          <svg className="bd-tripper-ring-svg" viewBox="0 0 500 500">
            <circle
              cx="250"
              cy="250"
              r={ringR}
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="4"
            />
            {selectedPlace && (
              <circle
                cx="250"
                cy="250"
                r={ringR}
                fill="none"
                stroke="#ff7900"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 250 250)"
                style={{ transition: 'stroke-dashoffset 260ms linear' }}
              />
            )}
          </svg>
        </div>
      )}

      {/* HUD */}
      <div className="bd-hud">
        <header className="bd-top-bar">
          <div className="bd-top-left">
              <BackButton
                onClick={() => setShowBackTransition(true)}
                title="Back to Home"
                aria-label="Back to Home"
              />

              {/* Google Maps-Style Destination Search Bar (always from current location) */}
              <div className="bd-search-wrap">
                <form
                  className="bd-search-bar"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchResults.length > 0) {
                      handleNavigateFromSearch(searchResults[0]);
                    }
                  }}
                >
                  {searchLoading ? (
                    <Loader2 size={16} className="bd-search-icon bd-spin" aria-hidden="true" />
                  ) : (
                    <Search size={16} className="bd-search-icon" aria-hidden="true" />
                  )}
                  <input
                    id="bd-search-input"
                    name="destinationSearch"
                    type="search"
                    className="bd-search-input"
                    value={searchQuery}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder="Search destination…"
                    aria-label="Search destination location"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="bd-search-clear"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                        setSearchError(null);
                      }}
                      aria-label="Clear search"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </form>

                {searchOpen && (searchQuery.trim().length >= 2 || searchResults.length > 0 || searchError) && (
                  <div className="bd-search-dropdown" role="listbox" aria-label="Search results">
                    {searchLoading && searchResults.length === 0 && (
                      <div className="bd-search-empty">Searching locations…</div>
                    )}
                    {!searchLoading && searchError && searchResults.length === 0 && (
                      <div className="bd-search-empty">{searchError}</div>
                    )}
                    {searchResults.map((item) => (
                      <div key={item.id} className="bd-search-item" role="option" aria-selected={false}>
                        <div
                          className="bd-search-item-info"
                          onClick={() => handleNavigateFromSearch(item)}
                        >
                          <div className="bd-search-item-name">{item.name}</div>
                          <div className="bd-search-item-meta">
                            {formatDistance(item.distanceM)} • {formatCardinalDirection(item.bearingDeg)} •{' '}
                            {item.subtitle}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="bd-search-nav-btn"
                          onClick={() => handleNavigateFromSearch(item)}
                          aria-label={`Navigate to ${item.name}`}
                        >
                          <Navigation size={12} aria-hidden="true" />
                          <span>Navigate</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bd-status-pill">
                <span
                  className={`bd-status-dot ${
                    isTracking ? (gpsMode === 'sim' ? 'is-sim' : 'is-live') : ''
                  }`}
                />
                <span>
                  {baseLabel}
                  {selectedPlace ? ` → ${selectedPlace.name}` : ''}
                </span>
              </div>

              {!isTracking ? (
                <button type="button" className="bd-pill-btn is-orange" onClick={handleStart}>
                  <Play size={13} aria-hidden="true" />
                  <span>Start</span>
                </button>
              ) : (
                <button type="button" className="bd-pill-btn is-red" onClick={() => void handleStop()}>
                  <Square size={12} aria-hidden="true" />
                  <span>Stop</span>
                </button>
              )}

              {selectedPlace && (
                <button
                  type="button"
                  className="bd-pill-btn is-green"
                  onClick={() => void triggerArrival(selectedPlace.name)}
                >
                  <Flag size={12} aria-hidden="true" />
                  <span>Mark Reached</span>
                </button>
              )}

              <button type="button" className="bd-pill-btn" onClick={() => void handleReset()}>
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

          {/* Right-Side Turn Pod — Minimal: direction arrow + distance only */}
          <aside
            className={`bd-turn-pod ${
              progress && progress.nextTurnDistM <= 30 ? 'is-urgent' : ''
            }`}
            aria-label="Turn-by-turn direction pod"
            style={{ justifyContent: 'center', gap: 4, overflow: 'hidden' }}
          >
            {isTracking && <span className="bd-turn-pod-ring" aria-hidden="true" />}
            <div>{renderTurnArrow(progress?.nextTurnKind ?? 'straight')}</div>
            <div className="bd-turn-dist">
              {progress ? formatDistance(progress.nextTurnDistM) : 'Ready'}
            </div>
          </aside>
        </header>

        {gpsError && <div className="bd-notice">{gpsError}</div>}

        {/* Right control rail */}
        <div className="bd-right-rail">
          <button
            type="button"
            className={`bd-icon-btn bd-places-btn ${showPlacesModal ? 'is-active' : ''}`}
            onClick={() => setShowPlacesModal(true)}
            aria-label="Places Visited"
            title={`Places Visited (${travelMemories.length})`}
          >
            <Camera size={18} aria-hidden="true" />
            {travelMemories.length > 0 && (
              <span className="bd-places-badge">{travelMemories.length}</span>
            )}
          </button>
          <button
            type="button"
            className="bd-icon-btn"
            onClick={() => {
              setOverviewMode(false);
              setFollowMode(false);
              const map = mapRef.current;
              const currentZoom = map ? map.getZoom() : zoom;
              const maxZoom = basemap === 'satellite' ? 17 : 20;
              const nextZoom = Math.min(maxZoom, Math.round((currentZoom + 1) * 10) / 10);
              setZoom(nextZoom);
              if (map) {
                map.easeTo({ zoom: nextZoom, bearing: 0, duration: 220 });
              }
            }}
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`bd-icon-btn bd-places-btn ${showPlacesModal ? 'is-active' : ''}`}
            onClick={() => setShowPlacesModal(true)}
            aria-label="Places Visited"
            title={`Places Visited (${travelMemories.length})`}
          >
            <Camera size={18} aria-hidden="true" />
            {travelMemories.length > 0 && (
              <span className="bd-places-badge">{travelMemories.length}</span>
            )}
          </button>
          <button
            type="button"
            className="bd-icon-btn"
            onClick={() => {
              setOverviewMode(false);
              setFollowMode(false);
              const map = mapRef.current;
              const currentZoom = map ? map.getZoom() : zoom;
              const nextZoom = Math.max(3.5, Math.round((currentZoom - 1) * 10) / 10);
              setZoom(nextZoom);
              if (map) {
                map.easeTo({
                  zoom: nextZoom,
                  bearing: 0,
                  pitch: nextZoom <= 6 ? 0 : map.getPitch(),
                  ...(nextZoom <= 4.5 ? { center: [78.9629, 22.5937] } : {}),
                  duration: 240,
                });
              }
            }}
            aria-label="Zoom out"
            title="Zoom out (-)"
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`bd-icon-btn ${followMode && !overviewMode ? 'is-active' : ''}`}
            onClick={() => {
              if (followMode && !overviewMode) {
                setFollowMode(false);
                return;
              }
              const targetZoom = isTracking ? RIDING_ZOOM : 15.5;
              setOverviewMode(false);
              setFollowMode(true);
              setZoom(targetZoom);
              const map = mapRef.current;
              if (map) {
                const target = riderFix
                  ? ([riderFix.lon, riderFix.lat] as [number, number])
                  : ([baseCoords.lon, baseCoords.lat] as [number, number]);
                programmaticRef.current = true;
                map.easeTo({
                  center: target,
                  zoom: basemap === 'satellite' ? Math.min(17, targetZoom) : targetZoom,
                  bearing: courseUp ? (riderFix?.bearingDeg ?? compassDeg ?? 0) : 0,
                  pitch: isTracking ? 55 : 30,
                  duration: 420,
                });
                window.setTimeout(() => {
                  programmaticRef.current = false;
                }, 460);
              }
            }}
            aria-label={followMode && !overviewMode ? 'Disable follow / free pan' : 'Recenter on rider'}
            title={followMode && !overviewMode ? 'Recenter: ON (click to unlock)' : 'Recenter: OFF (click to center & zoom)'}
          >
            <Crosshair size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`bd-icon-btn ${followMode && courseUp && !overviewMode && basemap === 'roads' ? 'is-active' : ''}`}
            onClick={() => {
              const isCarActive = followMode && courseUp && !overviewMode && basemap === 'roads';
              if (isCarActive) {
                setCourseUp(false);
                setFollowMode(false);
                setZoom(IDLE_ZOOM);
                const map = mapRef.current;
                if (map) {
                  programmaticRef.current = true;
                  map.easeTo({ zoom: IDLE_ZOOM, bearing: 0, pitch: 28, duration: 380 });
                  window.setTimeout(() => {
                    programmaticRef.current = false;
                  }, 420);
                }
                return;
              }
              setBasemap('roads');
              setCourseUp(true);
              setFollowMode(true);
              setOverviewMode(false);
              setZoom(17.5);
            }}
            aria-label={followMode && courseUp && !overviewMode && basemap === 'roads' ? 'Exit Car Driving View' : 'Enter Car Driving View'}
            title={followMode && courseUp && !overviewMode && basemap === 'roads' ? 'Car View: ON (click to exit)' : 'Car View: OFF (Apple Dark 3D road)'}
          >
            <Car size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`bd-icon-btn ${voiceEnabled ? 'is-active' : ''}`}
            onClick={() => setVoiceEnabled((v) => !v)}
            aria-label={voiceEnabled ? 'Mute voice guidance' : 'Enable voice guidance'}
            title={voiceEnabled ? 'Voice Guidance: ON' : 'Voice Guidance: OFF'}
          >
            {voiceEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`bd-icon-btn ${courseUp ? 'is-active' : ''}`}
            onClick={() => setCourseUp((c) => !c)}
            aria-label="Toggle North Up / Course Up"
            title={courseUp ? 'Compass: Course Up (click for North Up)' : 'Compass: North Up (click for Course Up)'}
          >
            <Compass size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="bd-icon-btn"
            onClick={() => setBasemap((b) => (b === 'satellite' ? 'roads' : 'satellite'))}
            aria-label="Toggle Satellite / Apple Dark Roads"
            title={basemap === 'satellite' ? 'Layers: Satellite (click for Apple Dark)' : 'Layers: Apple Dark (click for Satellite)'}
          >
            <Layers size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`bd-icon-btn ${overviewMode ? 'is-active' : ''}`}
            onClick={() => setOverviewMode((o) => !o)}
            aria-label="Toggle full route overview"
            title={overviewMode ? 'Overview: ON (click to resume)' : 'Overview: OFF (fit full route)'}
          >
            <MapIcon size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Bottom Dock — Android Auto Driving Bar OR Tripper TFT Metrics + N/S/E/W */}
        <footer className="bd-bottom-dock">
          {navUiMode === 'auto' && selectedPlace ? (
            <div className="bd-aa-bottom-bar" role="region" aria-label="Android Auto trip summary">
              <div className="bd-aa-eta-block">
                <span className="bd-aa-eta-main">{formatEta(etaSeconds)}</span>
                <span className="bd-aa-eta-sub">
                  {progress ? `${formatDistance(progress.remainingM)} left` : '—'}
                  {arrivalClock ? ` • ${arrivalClock}` : ''}
                  {` • ${formatDistance(travelledM)} done`}
                </span>
              </div>

              <div className="bd-aa-speed-chip" aria-label="Current speed">
                <span className="bd-aa-speed-val">{Math.round(riderFix?.speedKmh ?? 0)}</span>
                <span className="bd-aa-speed-unit">KM/H</span>
              </div>

              <div className="bd-aa-actions">
                <button
                  type="button"
                  className={`bd-icon-btn ${overviewMode ? 'is-active' : ''}`}
                  onClick={() => setOverviewMode((o) => !o)}
                  aria-label="Toggle full route overview"
                  title={overviewMode ? 'Resume 3D Follow' : 'Route Overview'}
                >
                  <MapIcon size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="bd-pill-btn is-green"
                  onClick={() => void triggerArrival(selectedPlace.name)}
                >
                  <Flag size={13} aria-hidden="true" />
                  <span>Reached</span>
                </button>
                <button
                  type="button"
                  className="bd-aa-end-btn"
                  onClick={() => void handleReset()}
                  aria-label="End navigation"
                >
                  <X size={15} aria-hidden="true" />
                  <span>End</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="bd-metrics-bar">
                <div className="bd-metric">
                  <span className="bd-metric-lbl">Travelled</span>
                  <span className="bd-metric-val is-orange">{formatDistance(travelledM)}</span>
                </div>
                <div className="bd-metric">
                  <span className="bd-metric-lbl">Remaining</span>
                  <span className="bd-metric-val is-green">
                    {progress ? formatDistance(progress.remainingM) : '—'}
                  </span>
                </div>
                <div className="bd-metric">
                  <span className="bd-metric-lbl">ETA</span>
                  <span className="bd-metric-val">{selectedPlace ? formatEta(etaSeconds) : '—'}</span>
                </div>
                <div className="bd-metric">
                  <span className="bd-metric-lbl">Time</span>
                  <span className="bd-metric-val">{formatDuration(elapsedSec)}</span>
                </div>
              </div>
            </>
          )}
        </footer>
      </div>

      {/* Persistent Clickable Destination Reached Modal Pop-Up */}
      {arrivalModal && (
        <div className="bd-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="bd-arrival-title">
          <div className="bd-modal">
            <div className="bd-modal-badge">
              <CheckCircle2 size={30} aria-hidden="true" />
            </div>
            <h2 id="bd-arrival-title">Destination Reached!</h2>
            <p>You arrived at {arrivalModal.destinationName}. Tracking stopped automatically.</p>
            <div className="bd-modal-stats">
              <div className="bd-modal-stat">
                <span>Travelled</span>
                <strong>{formatDistance(arrivalModal.travelledM)}</strong>
              </div>
              <div className="bd-modal-stat">
                <span>Duration</span>
                <strong>{formatDuration(arrivalModal.durationSec)}</strong>
              </div>
              <div className="bd-modal-stat">
                <span>Max Base</span>
                <strong>{formatDistance(arrivalModal.maxFromBaseM)}</strong>
              </div>
            </div>
            <div className="bd-memory-upload">
              <label className="bd-memory-upload-btn">
                <Camera size={16} aria-hidden="true" />
                <span>{arrivalPhotoDataUrl ? 'Change Trip Photo' : 'Upload Trip Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setArrivalPhotoDataUrl(reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {arrivalPhotoDataUrl && (
                <img
                  src={arrivalPhotoDataUrl}
                  alt="Trip memory preview"
                  className="bd-memory-preview"
                />
              )}
            </div>
            <div className="bd-modal-actions">
              <button
                type="button"
                className="bd-modal-secondary"
                onClick={() => {
                  setArrivalPhotoDataUrl(null);
                  setArrivalModal(null);
                  void handleReset();
                }}
              >
                Reset
              </button>
              <button
                type="button"
                className="bd-modal-primary"
                onClick={() => {
                  if (arrivalModal) {
                    const coords = riderFix ?? baseCoords;
                    const saved = travelMemoryService.add({
                      userId: user?.id,
                      placeName: arrivalModal.destinationName,
                      lat: coords.lat,
                      lon: coords.lon,
                      photoDataUrl: arrivalPhotoDataUrl || '',
                      dateIso: new Date().toISOString(),
                      travelledM: arrivalModal.travelledM,
                      durationSec: arrivalModal.durationSec,
                    });
                    setTravelMemories((prev) => [saved, ...prev]);
                  }
                  setArrivalPhotoDataUrl(null);
                  setArrivalModal(null);
                }}
              >
                {arrivalPhotoDataUrl ? 'Save Memory' : 'OK, Done'}
              </button>
            </div>
          </div>
        </div>
      )}
      {showPlacesModal && (
        <div
          className="bd-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Places Visited"
          onClick={() => setShowPlacesModal(false)}
        >
          <div className="bd-modal-card bd-places-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="bd-memory-close"
              aria-label="Close Places Visited"
              onClick={() => setShowPlacesModal(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <h2 className="bd-places-title">Places Visited</h2>
            <p className="bd-places-subtitle">
              Saved to <code>places_visited</code> (Cloudinary &amp; Firestore)
            </p>
            {travelMemories.length === 0 ? (
              <div className="bd-places-empty">
                No places visited yet. Reach a destination to save your first visit!
              </div>
            ) : (
              <div className="bd-places-list">
                {travelMemories.map((mem) => (
                  <div key={mem.id} className="bd-place-card">
                    <div
                      className="bd-place-thumb-wrap"
                      onClick={() => {
                        setShowPlacesModal(false);
                        setSelectedMemory(mem);
                        mapRef.current?.flyTo({ center: [mem.lon, mem.lat], zoom: 16 });
                      }}
                    >
                      {mem.photoDataUrl ? (
                        <img src={mem.photoDataUrl} alt={mem.placeName} className="bd-place-thumb" />
                      ) : (
                        <div className="bd-place-placeholder">
                          <Camera size={22} aria-hidden="true" />
                          <span>No photo</span>
                        </div>
                      )}
                    </div>
                    <div className="bd-place-info">
                      <strong>{mem.placeName}</strong>
                      <span>{new Date(mem.dateIso).toLocaleString()}</span>
                      <span className="bd-place-meta">
                        {formatDistance(mem.travelledM)} · {formatDuration(mem.durationSec)}
                      </span>
                    </div>
                    <label className="bd-place-upload-btn" title={mem.photoDataUrl ? 'Replace photo' : 'Upload photo'}>
                      <Camera size={15} aria-hidden="true" />
                      <span>{mem.photoDataUrl ? 'Edit' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              const updated = travelMemoryService.updatePhoto(mem.id, reader.result);
                              setTravelMemories(updated);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {selectedMemory && (
        <div
          className="bd-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Trip memory at ${selectedMemory.placeName}`}
          onClick={() => setSelectedMemory(null)}
        >
          <div className="bd-modal-card bd-memory-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="bd-memory-close"
              aria-label="Close memory popup"
              onClick={() => setSelectedMemory(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <img
              src={selectedMemory.photoDataUrl}
              alt={selectedMemory.placeName}
              className="bd-memory-full-img"
            />
            <h3>{selectedMemory.placeName}</h3>
            <p className="bd-memory-date">
              {new Date(selectedMemory.dateIso).toLocaleString()}
            </p>
            <div className="bd-modal-stats">
              <div className="bd-modal-stat">
                <span>Travelled</span>
                <strong>{formatDistance(selectedMemory.travelledM)}</strong>
              </div>
              <div className="bd-modal-stat">
                <span>Duration</span>
                <strong>{formatDuration(selectedMemory.durationSec)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
      {showBackTransition && (
        <VillageDogTransition
          direction="backward"
          fromStep="Travel Tracker"
          toStep="Home"
          durationMs={3000}
          onComplete={() => {
            setShowBackTransition(false);
            navigate('/homepage');
          }}
        />
      )}
    </main>
  );
};
