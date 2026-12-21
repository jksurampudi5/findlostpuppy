/**
 * Nearby 5 km place discovery via OpenStreetMap Overpass API.
 * Computes exact Haversine distance and initial bearing from the confirmed
 * base coordinates, groups results into NORTH / SOUTH / EAST / WEST quadrants,
 * and caches responses in memory + localStorage to avoid repeated requests.
 */

import type { CardinalQuadrant, NearbyPlace } from '../types/navigation';
import { haversineMeters, initialBearingDeg } from '../utils/geoNavigation';
import { locationService } from './locationService';

export const DEFAULT_DISCOVERY_RADIUS_M = 5_000;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PER_QUADRANT = 12;
const STORAGE_PREFIX = 'flp_nearby_places_v1:';
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
];

interface CachedPlacesPayload {
  fetchedAtMs: number;
  places: NearbyPlace[];
}

export interface NearbyPlacesResult {
  places: NearbyPlace[];
  fromCache: boolean;
  error: string | null;
}

const memoryCache = new Map<string, CachedPlacesPayload>();

export function bearingToQuadrant(bearingDeg: number): CardinalQuadrant {
  const b = ((bearingDeg % 360) + 360) % 360;
  if (b >= 315 || b < 45) return 'NORTH';
  if (b >= 45 && b < 135) return 'EAST';
  if (b >= 135 && b < 225) return 'SOUTH';
  return 'WEST';
}

function buildCacheKey(lat: number, lon: number, radiusM: number): string {
  return `${STORAGE_PREFIX}v3:${lat.toFixed(3)},${lon.toFixed(3)},${Math.round(radiusM)}`;
}

function readCache(key: string): NearbyPlace[] | null {
  const now = Date.now();
  const mem = memoryCache.get(key);
  if (mem && now - mem.fetchedAtMs < CACHE_TTL_MS) {
    return mem.places;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPlacesPayload;
    if (
      parsed &&
      Array.isArray(parsed.places) &&
      typeof parsed.fetchedAtMs === 'number' &&
      now - parsed.fetchedAtMs < CACHE_TTL_MS
    ) {
      memoryCache.set(key, parsed);
      return parsed.places;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeCache(key: string, places: NearbyPlace[]): void {
  const payload: CachedPlacesPayload = { fetchedAtMs: Date.now(), places };
  memoryCache.set(key, payload);
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore quota/storage errors
  }
}

function resolveCategory(tags: Record<string, string | undefined>): string {
  const raw =
    tags.place ||
    tags.amenity ||
    tags.tourism ||
    tags.leisure ||
    tags.natural ||
    tags.shop ||
    'place';
  return raw.replace(/_/g, ' ');
}

function buildOverpassQuery(lat: number, lon: number, radiusM: number): string {
  const r = Math.round(radiusM);
  const c = `${lat.toFixed(6)},${lon.toFixed(6)}`;
  return [
    '[out:json][timeout:10];',
    '(',
    `  node["place"~"village|hamlet|suburb|neighbourhood|town|locality"]["name"](around:${r},${c});`,
    `  node["amenity"~"hospital|clinic|pharmacy|police|fuel|school|college|place_of_worship|bus_station|marketplace|veterinary"]["name"](around:${r},${c});`,
    `  node["tourism"~"attraction|viewpoint|park"]["name"](around:${r},${c});`,
    `  way["place"~"village|hamlet|suburb|neighbourhood|town"]["name"](around:${r},${c});`,
    `  way["leisure"="park"]["name"](around:${r},${c});`,
    ');',
    'out center 120;',
  ].join('\n');
}

function formatElementsToPlaces(
  elements: Array<{
    type: string;
    id: number;
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string | undefined>;
  }>,
  baseLat: number,
  baseLon: number,
  radiusM: number
): NearbyPlace[] {
  const seenNames = new Set<string>();
  const rawPlaces: NearbyPlace[] = [];

  for (const el of elements) {
    const name = el.tags?.name?.trim();
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (!name || typeof lat !== 'number' || typeof lon !== 'number') continue;

    const distanceM = haversineMeters(baseLat, baseLon, lat, lon);
    if (distanceM < 30 || distanceM > radiusM) continue;

    const normName = name.toLowerCase();
    if (seenNames.has(normName)) continue;
    seenNames.add(normName);

    const bearingDeg = initialBearingDeg(baseLat, baseLon, lat, lon);
    rawPlaces.push({
      id: `${el.type}:${el.id}`,
      name,
      lat,
      lon,
      distanceM,
      bearingDeg,
      quadrant: bearingToQuadrant(bearingDeg),
      category: resolveCategory(el.tags || {}),
    });
  }

  rawPlaces.sort((a, b) => a.distanceM - b.distanceM);

  const counts: Record<CardinalQuadrant, number> = {
    NORTH: 0,
    SOUTH: 0,
    EAST: 0,
    WEST: 0,
  };
  const balanced: NearbyPlace[] = [];
  for (const place of rawPlaces) {
    if (counts[place.quadrant] >= MAX_PER_QUADRANT) continue;
    counts[place.quadrant] += 1;
    balanced.push(place);
  }
  return balanced;
}

const PHOTON_REVERSE_ENDPOINT = 'https://photon.komoot.io/reverse';

function offsetCoord(
  lat: number,
  lon: number,
  northMeters: number,
  eastMeters: number
): { lat: number; lon: number } {
  const dLat = northMeters / 111_320;
  const dLon = eastMeters / (111_320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  return { lat: lat + dLat, lon: lon + dLon };
}

const MAJOR_PLACE_VALUES = new Set(['village', 'town', 'city', 'hamlet']);
const MINOR_PLACE_VALUES = new Set([
  'suburb',
  'neighbourhood',
  'neighborhood',
  'locality',
  'quarter',
  'ward',
  'isolated_dwelling',
  'borough',
]);

async function loadDistrictLocalityNames(
  stateName?: string,
  districtName?: string
): Promise<Set<string>> {
  const names = new Set<string>();
  if (!stateName || !districtName) return names;
  try {
    const dist = locationService.getDistrict(stateName, districtName);
    if (!dist) return names;
    const locs = await locationService.getLocalities(dist.districtCode);
    for (const loc of locs) {
      const cleaned = loc.localityName.trim().toLowerCase();
      if (cleaned) names.add(cleaned);
    }
  } catch {
    // Non-fatal; fall back to OSM place type filter
  }
  return names;
}

async function fetchPhotonNearby(
  baseLat: number,
  baseLon: number,
  radiusM: number,
  baseNameLower: string,
  officialNames: Set<string>,
  signal?: AbortSignal
): Promise<NearbyPlace[]> {
  const probeDist = Math.min(2_800, Math.round(radiusM * 0.56));
  const probes = [
    { ...offsetCoord(baseLat, baseLon, probeDist, 0), radiusKm: 4.5 },
    { ...offsetCoord(baseLat, baseLon, -probeDist, 0), radiusKm: 4.5 },
    { ...offsetCoord(baseLat, baseLon, 0, probeDist), radiusKm: 4.5 },
    { ...offsetCoord(baseLat, baseLon, 0, -probeDist), radiusKm: 4.5 },
    { lat: baseLat, lon: baseLon, radiusKm: 5 },
  ];

  const seenNames = new Set<string>();
  const collected: Array<NearbyPlace & { priority: number }> = [];

  // Batch probes gently (2 at a time) so public Photon doesn't rate-limit with CORS-less 429s
  const fetchProbe = async (probe: { lat: number; lon: number; radiusKm: number }) => {
    if (signal?.aborted) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7_000);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const url =
        `${PHOTON_REVERSE_ENDPOINT}?lat=${probe.lat.toFixed(5)}&lon=${probe.lon.toFixed(5)}` +
        `&radius=${probe.radiusKm}&limit=40`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return;
      const data = await res.json();
      const features: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: Record<string, any>;
      }> = Array.isArray(data?.features) ? data.features : [];

      for (const feat of features) {
        const coords = feat.geometry?.coordinates;
        const props = feat.properties || {};
        const name = typeof props.name === 'string' ? props.name.trim() : '';
        if (!name || !Array.isArray(coords) || coords.length < 2) continue;

        const osmKey = String(props.osm_key || '').toLowerCase();
        const osmVal = String(props.osm_value || '').toLowerCase();
        const norm = name.toLowerCase();

        // Match against official Location component villages/towns first
        const isOfficialVillage = officialNames.has(norm);
        const isMajorOsmPlace =
          (osmKey === 'place' && MAJOR_PLACE_VALUES.has(osmVal)) ||
          (osmKey === 'boundary' && osmVal === 'administrative');
        const isMinorOsmPlace = osmKey === 'place' && MINOR_PLACE_VALUES.has(osmVal);

        if (!isOfficialVillage && !isMajorOsmPlace && !isMinorOsmPlace) continue;

        if (baseNameLower && (norm === baseNameLower || norm.startsWith(`${baseNameLower} `))) {
          continue;
        }

        const [lon, lat] = coords;
        if (typeof lat !== 'number' || typeof lon !== 'number') continue;

        const distanceM = haversineMeters(baseLat, baseLon, lat, lon);
        if (distanceM < 300 || distanceM > radiusM) continue;

        if (seenNames.has(norm)) continue;
        seenNames.add(norm);

        const priority = isOfficialVillage ? 0 : isMajorOsmPlace ? 1 : 2;
        const bearingDeg = initialBearingDeg(baseLat, baseLon, lat, lon);
        collected.push({
          id: `photon:${props.osm_type || 'N'}:${props.osm_id || `${lat.toFixed(4)},${lon.toFixed(4)}`}`,
          name,
          lat,
          lon,
          distanceM,
          bearingDeg,
          quadrant: bearingToQuadrant(bearingDeg),
          category: osmVal.replace(/_/g, ' ') || 'village',
          priority,
        });
      }
    } catch {
      // Ignore single probe timeout/error so other directions still populate
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    }
  };

  for (let i = 0; i < probes.length; i += 2) {
    if (signal?.aborted) break;
    await Promise.all(probes.slice(i, i + 2).map((probe) => fetchProbe(probe)));
    if (i + 2 < probes.length && !signal?.aborted) {
      await new Promise((r) => window.setTimeout(r, 120));
    }
  }

  // Rank official Location-dropdown villages/towns ahead of minor colonies, then by distance
  collected.sort((a, b) => a.priority - b.priority || a.distanceM - b.distanceM);

  const counts: Record<CardinalQuadrant, number> = {
    NORTH: 0,
    SOUTH: 0,
    EAST: 0,
    WEST: 0,
  };
  const balanced: NearbyPlace[] = [];
  for (const place of collected) {
    if (counts[place.quadrant] >= MAX_PER_QUADRANT) continue;
    counts[place.quadrant] += 1;
    const { priority: _p, ...clean } = place;
    balanced.push(clean);
  }
  return balanced;
}

export async function fetchNearbyPlaces(
  baseLat: number,
  baseLon: number,
  radiusM = DEFAULT_DISCOVERY_RADIUS_M,
  signal?: AbortSignal,
  baseName?: string,
  stateName?: string,
  districtName?: string
): Promise<NearbyPlacesResult> {
  const baseNameLower = (baseName || '').trim().toLowerCase();
  const cacheKey = buildCacheKey(baseLat, baseLon, radiusM);
  const cached = readCache(cacheKey);
  if (cached && cached.length > 0) {
    return { places: cached, fromCache: true, error: null };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      places: [],
      fromCache: false,
      error: 'Offline — connect to internet to discover nearby places.',
    };
  }

  // Primary: fast 4-direction Photon lookup ranked by official Location component villages/towns
  try {
    const officialNames = await loadDistrictLocalityNames(stateName, districtName);
    const photonPlaces = await fetchPhotonNearby(
      baseLat,
      baseLon,
      radiusM,
      baseNameLower,
      officialNames,
      signal
    );
    if (photonPlaces.length > 0) {
      writeCache(cacheKey, photonPlaces);
      return { places: photonPlaces, fromCache: false, error: null };
    }
  } catch {
    // Fall through to Overpass mirrors
  }

  const query = buildOverpassQuery(baseLat, baseLon, radiusM);
  let lastError = 'Could not load nearby places. Check network connection.';

  // Try multiple Overpass mirrors with GET (better CORS/cache behavior than POST)
  for (const endpoint of OVERPASS_ENDPOINTS) {
    if (signal?.aborted) {
      return { places: [], fromCache: false, error: null };
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9_000);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort, { once: true });

    try {
      const url = `${endpoint}?data=${encodeURIComponent(query)}`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        lastError = `Nearby places service returned ${res.status}.`;
        continue;
      }
      const data = await res.json();
      const elements = Array.isArray(data?.elements) ? data.elements : [];
      const balanced = formatElementsToPlaces(elements, baseLat, baseLon, radiusM);
      if (balanced.length > 0) {
        writeCache(cacheKey, balanced);
        return { places: balanced, fromCache: false, error: null };
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' && signal?.aborted) {
        return { places: [], fromCache: false, error: null };
      }
      lastError = 'Nearby places mirror timed out — retrying...';
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    }
  }

  return {
    places: [],
    fromCache: false,
    error: lastError,
  };
}

export function groupPlacesByQuadrant(
  places: NearbyPlace[]
): Record<CardinalQuadrant, NearbyPlace[]> {
  return {
    NORTH: places.filter((p) => p.quadrant === 'NORTH'),
    SOUTH: places.filter((p) => p.quadrant === 'SOUTH'),
    EAST: places.filter((p) => p.quadrant === 'EAST'),
    WEST: places.filter((p) => p.quadrant === 'WEST'),
  };
}
