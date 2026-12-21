import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

// Ensure MapLibre GL loads its web worker reliably in both Vite dev server and Capacitor Android WebView.
maplibregl.setWorkerUrl(maplibreWorkerUrl);
import type {
  CardinalQuadrant,
  DogTelemetry,
  GpsFix,
  GpxTrack,
  NavViewMode,
  NearbyPlace,
  RouteSummary,
} from '../../types/navigation';
import { decimateTrack } from '../../utils/gpxParser';

// 100% free, zero-API-key OpenFreeMap vector basemaps + Esri World Imagery Satellite Hybrid.
export type MapStyleId = 'satellite' | 'liberty' | 'bright' | 'positron' | 'dark';

const SATELLITE_HYBRID_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  name: 'Satellite Hybrid',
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
      id: 'satellite-base',
      type: 'raster',
      source: 'esri-satellite',
      minzoom: 0,
      maxzoom: 22,
    },
    {
      id: 'sat-roads-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 11,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': 'rgba(13, 14, 16, 0.72)',
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 15, 5, 18, 10],
      },
    },
    {
      id: 'sat-roads-line',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 11,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': [
          'match',
          ['get', 'class'],
          ['motorway', 'trunk', 'primary'],
          'rgba(255, 179, 71, 0.85)',
          ['secondary', 'tertiary'],
          'rgba(255, 255, 255, 0.75)',
          'rgba(226, 232, 240, 0.55)',
        ],
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 2.8, 18, 6],
      },
    },
    {
      id: 'sat-road-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 13,
      layout: {
        'symbol-placement': 'line',
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': 'rgba(10, 12, 16, 0.9)',
        'text-halo-width': 1.8,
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
      },
      paint: {
        'text-color': '#93c5fd',
        'text-halo-color': 'rgba(10, 12, 16, 0.9)',
        'text-halo-width': 1.6,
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
        'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 13, 14, 16, 16],
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': 'rgba(10, 12, 16, 0.92)',
        'text-halo-width': 2,
      },
    },
  ],
};

const MAP_STYLES: ReadonlyArray<{
  id: MapStyleId;
  label: string;
  style: string | maplibregl.StyleSpecification;
  isDark: boolean;
}> = [
  { id: 'satellite', label: 'Satellite', style: SATELLITE_HYBRID_STYLE, isDark: true },
];

function getInitialMapStyleId(): MapStyleId {
  return 'satellite';
}

function ensure3dBuildingsLayer(map: maplibregl.Map, isDark = false): void {
  const layerId = 'flp-3d-buildings';
  if (map.getLayer(layerId)) return;
  const style = map.getStyle();
  if (!style?.sources) return;
  const vectorSourceEntry = Object.entries(style.sources).find(
    ([, src]) => src && (src as { type?: string }).type === 'vector'
  );
  if (!vectorSourceEntry) return;
  const [sourceId] = vectorSourceEntry;

  const labelLayerId = (style.layers || []).find(
    (l) => l.type === 'symbol' && (l.layout as Record<string, unknown> | undefined)?.['text-field']
  )?.id;

  try {
    map.addLayer(
      {
        id: layerId,
        source: sourceId,
        'source-layer': 'building',
        type: 'fill-extrusion',
        minzoom: 13,
        paint: {
          'fill-extrusion-color': isDark ? '#1e293b' : '#cbd5e1',
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 10],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.85,
        },
      },
      labelLayerId
    );
  } catch {
    // Ignore if style already provides 3D buildings
  }
}

// Resilient offline fallback style in FindLostPuppy's Obsidian palette so
// the route polyline, 5 km zone, trail, and markers still render with zero internet.
const OFFLINE_OBSIDIAN_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  name: 'Obsidian Offline Fallback',
  sources: {},
  layers: [
    {
      id: 'obsidian-bg',
      type: 'background',
      paint: {
        'background-color': '#0b0e14',
      },
    },
  ],
};

const GPX_SOURCE_ID = 'flp-gpx-trail-source';
const ROUTE_SOURCE_ID = 'flp-active-route-source';
const ACCURACY_SOURCE_ID = 'flp-owner-accuracy-source';
const RADIUS_SOURCE_ID = 'flp-discovery-radius-source';
const TRAIL_SOURCE_ID = 'flp-movement-trail-source';
const PLACES_SOURCE_ID = 'flp-nearby-places-source';

function buildBaseMarkerElement(labelText: string): HTMLDivElement {
  const root = document.createElement('div');
  root.className = 'flp-map-marker flp-base-marker';
  root.setAttribute('aria-label', `Base location: ${labelText}`);
  root.innerHTML = `
    <div class="flp-base-pin"></div>
    <div class="flp-base-label"></div>
  `;
  const label = root.querySelector('.flp-base-label');
  if (label) label.textContent = labelText;
  return root;
}

function createCirclePolygon(
  lat: number,
  lon: number,
  radiusMeters: number,
  steps = 36
): GeoJSON.Feature<GeoJSON.Polygon> {
  const coords: [number, number][] = [];
  const latRad = (lat * Math.PI) / 180;
  const dLat = radiusMeters / 111_320;
  const dLon = radiusMeters / (111_320 * Math.max(0.1, Math.cos(latRad)));
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    coords.push([lon + Math.cos(angle) * dLon, lat + Math.sin(angle) * dLat]);
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  };
}

function buildOwnerMarkerElement(): HTMLDivElement {
  const root = document.createElement('div');
  root.className = 'flp-map-marker flp-owner-marker';
  root.setAttribute('aria-label', 'Your location');
  root.innerHTML = `
    <div class="flp-owner-pulse"></div>
    <div class="flp-owner-cone"></div>
    <div class="flp-owner-core"></div>
  `;
  return root;
}

function buildDogMarkerElement(dogName: string, photoUrl?: string): HTMLDivElement {
  const root = document.createElement('div');
  root.className = 'flp-map-marker flp-dog-marker';
  root.setAttribute('aria-label', `${dogName} location`);

  const safeInitial = (dogName.trim()[0] || 'D').toUpperCase();
  const avatarHtml = photoUrl
    ? `<img src="${photoUrl.replace(/"/g, '&quot;')}" alt="" class="flp-dog-avatar-img" />`
    : `<span class="flp-dog-avatar-fallback">${safeInitial}</span>`;

  root.innerHTML = `
    <div class="flp-dog-pulse"></div>
    <div class="flp-dog-badge">${avatarHtml}</div>
    <div class="flp-dog-label"></div>
  `;
  const label = root.querySelector('.flp-dog-label');
  if (label) label.textContent = dogName;
  return root;
}

export interface NavMapCanvasProps {
  ownerFix: GpsFix | null;
  baseCoords: { lat: number; lon: number } | null;
  baseLabel: string;
  discoveryRadiusM?: number;
  movementTrail: Array<{ lat: number; lon: number }>;
  nearbyPlaces: NearbyPlace[];
  activeQuadrant: CardinalQuadrant | 'ALL';
  selectedPlaceId: string | null;
  onSelectPlace?: (place: NearbyPlace) => void;
  dogTelemetry?: DogTelemetry | null;
  gpxTrack?: GpxTrack | null;
  activeRoute: RouteSummary | null;
  viewMode: NavViewMode;
  followTarget: 'base' | 'both' | 'owner' | 'dog' | 'free';
  zoom: number;
  recenterSignal: number;
  movementHeadingDeg?: number | null;
  compassHeadingDeg?: number | null;
  isTracking?: boolean;
  tripperDashMode?: boolean;
  onUserPan: () => void;
  onZoomChange: (zoom: number) => void;
  onBearingChange: (bearingDeg: number) => void;
  onTileStatusChange: (offlineTilesWarning: boolean) => void;
}

/** Smoothly rotates from current bearing toward target along the shortest arc. */
function shortestBearingTarget(currentDeg: number, targetDeg: number): number {
  const delta = ((((targetDeg - currentDeg) % 360) + 540) % 360) - 180;
  return currentDeg + delta;
}

export const NavMapCanvas: React.FC<NavMapCanvasProps> = ({
  ownerFix,
  baseCoords,
  baseLabel,
  discoveryRadiusM = 5_000,
  movementTrail,
  nearbyPlaces,
  activeQuadrant,
  selectedPlaceId,
  onSelectPlace,
  dogTelemetry = null,
  gpxTrack = null,
  activeRoute,
  viewMode,
  followTarget,
  zoom,
  recenterSignal,
  movementHeadingDeg = null,
  compassHeadingDeg = null,
  isTracking = false,
  tripperDashMode = false,
  onUserPan,
  onZoomChange,
  onBearingChange,
  onTileStatusChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const ownerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const baseMarkerRef = useRef<maplibregl.Marker | null>(null);
  const baseElRef = useRef<HTMLDivElement | null>(null);
  const dogMarkerRef = useRef<maplibregl.Marker | null>(null);
  const dogElRef = useRef<HTMLDivElement | null>(null);
  const styleReadyRef = useRef<boolean>(false);
  const fallbackAppliedRef = useRef<boolean>(false);
  const programmaticMoveRef = useRef<boolean>(false);
  const [activeStyleId] = useState<MapStyleId>(getInitialMapStyleId);
  const activeStyleRef = useRef<MapStyleId>(activeStyleId);
  const latestDataRef = useRef({
    ownerFix,
    baseCoords,
    discoveryRadiusM,
    movementTrail,
    nearbyPlaces,
    activeQuadrant,
    selectedPlaceId,
    dogTelemetry,
    gpxTrack,
    activeRoute,
  });
  const callbacksRef = useRef({
    onUserPan,
    onZoomChange,
    onBearingChange,
    onTileStatusChange,
    onSelectPlace,
  });
  const initialCenterRef = useRef<[number, number]>(
    baseCoords
      ? [baseCoords.lon, baseCoords.lat]
      : ownerFix
        ? [ownerFix.lon, ownerFix.lat]
        : dogTelemetry
          ? [dogTelemetry.lon, dogTelemetry.lat]
          : [78.4867, 17.385]
  );
  const initialZoomRef = useRef<number>(zoom);
  const initialBaseLabelRef = useRef<string>(baseLabel);
  const initialDogMetaRef = useRef({
    name: dogTelemetry?.dogName || 'Dog',
    photoUrl: dogTelemetry?.photoUrl,
  });

  useEffect(() => {
    latestDataRef.current = {
      ownerFix,
      baseCoords,
      discoveryRadiusM,
      movementTrail,
      nearbyPlaces,
      activeQuadrant,
      selectedPlaceId,
      dogTelemetry,
      gpxTrack,
      activeRoute,
    };
  }, [
    ownerFix,
    baseCoords,
    discoveryRadiusM,
    movementTrail,
    nearbyPlaces,
    activeQuadrant,
    selectedPlaceId,
    dogTelemetry,
    gpxTrack,
    activeRoute,
  ]);

  useEffect(() => {
    callbacksRef.current = {
      onUserPan,
      onZoomChange,
      onBearingChange,
      onTileStatusChange,
      onSelectPlace,
    };
  }, [onUserPan, onZoomChange, onBearingChange, onTileStatusChange, onSelectPlace]);

  const [webglError, setWebglError] = useState<string | null>(null);

  const syncGeoJsonLayers = useCallback((map: maplibregl.Map) => {
    if (!styleReadyRef.current) return;
    const {
      ownerFix: curOwner,
      gpxTrack: curTrack,
      activeRoute: curRoute,
    } = latestDataRef.current;

    // 1. GPX trail source & layers (subtle cyan trail inspired by OpenMotoDash)
    const decimatedPts = curTrack ? decimateTrack(curTrack.points, 600) : [];
    const gpxData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        decimatedPts.length >= 2
          ? [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'LineString',
                  coordinates: decimatedPts.map((p) => [p.lon, p.lat]),
                },
              },
            ]
          : [],
    };

    const existingGpxSource = map.getSource(GPX_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingGpxSource) {
      existingGpxSource.setData(gpxData);
    } else {
      map.addSource(GPX_SOURCE_ID, { type: 'geojson', data: gpxData });
      map.addLayer({
        id: 'flp-gpx-trail-casing',
        type: 'line',
        source: GPX_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#10182A',
          'line-width': 6,
          'line-opacity': 0.7,
        },
      });
      map.addLayer({
        id: 'flp-gpx-trail-line',
        type: 'line',
        source: GPX_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#38BDF8',
          'line-width': 2.5,
          'line-opacity': 0.65,
          'line-dasharray': [2, 2],
        },
      });
    }

    // 2. Active Owner -> Dog navigation route (Brand Orange #FF7900 + dark casing)
    const routeData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        curRoute && curRoute.coordinates.length >= 2
          ? [
              {
                type: 'Feature',
                properties: { source: curRoute.source },
                geometry: {
                  type: 'LineString',
                  coordinates: curRoute.coordinates,
                },
              },
            ]
          : [],
    };

    const existingRouteSource = map.getSource(ROUTE_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingRouteSource) {
      existingRouteSource.setData(routeData);
    } else {
      map.addSource(ROUTE_SOURCE_ID, { type: 'geojson', data: routeData });
      map.addLayer({
        id: 'flp-active-route-casing',
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#0B0C0E',
          'line-width': 9,
          'line-opacity': 0.9,
        },
      });
      map.addLayer({
        id: 'flp-active-route-line',
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#FF7900',
          'line-width': 5,
          'line-opacity': 0.96,
        },
      });
    }

    // 3. Owner GPS accuracy halo
    const accRadius =
      curOwner?.accuracyM && curOwner.accuracyM > 10
        ? Math.min(curOwner.accuracyM, 1500)
        : 0;
    const accData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        curOwner && accRadius > 0
          ? [createCirclePolygon(curOwner.lat, curOwner.lon, accRadius)]
          : [],
    };
    const existingAccSource = map.getSource(ACCURACY_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingAccSource) {
      existingAccSource.setData(accData);
    } else {
      map.addSource(ACCURACY_SOURCE_ID, { type: 'geojson', data: accData });
      map.addLayer({
        id: 'flp-owner-accuracy-fill',
        type: 'fill',
        source: ACCURACY_SOURCE_ID,
        paint: {
          'fill-color': '#38BDF8',
          'fill-opacity': 0.12,
        },
      });
      map.addLayer({
        id: 'flp-owner-accuracy-stroke',
        type: 'line',
        source: ACCURACY_SOURCE_ID,
        paint: {
          'line-color': '#38BDF8',
          'line-width': 1,
          'line-opacity': 0.35,
        },
      });
    }

    // 4. 5 km discovery radius circle around fixed base coordinates
    const {
      baseCoords: curBase,
      discoveryRadiusM: curRadius,
      movementTrail: curTrail,
      nearbyPlaces: curPlaces,
      activeQuadrant: curQuad,
      selectedPlaceId: curSelectedId,
    } = latestDataRef.current;

    const radiusData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: curBase
        ? [createCirclePolygon(curBase.lat, curBase.lon, curRadius, 72)]
        : [],
    };
    const existingRadiusSource = map.getSource(RADIUS_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingRadiusSource) {
      existingRadiusSource.setData(radiusData);
    } else {
      map.addSource(RADIUS_SOURCE_ID, { type: 'geojson', data: radiusData });
      map.addLayer({
        id: 'flp-discovery-radius-fill',
        type: 'fill',
        source: RADIUS_SOURCE_ID,
        paint: {
          'fill-color': '#FF7900',
          'fill-opacity': 0.04,
        },
      });
      map.addLayer({
        id: 'flp-discovery-radius-stroke',
        type: 'line',
        source: RADIUS_SOURCE_ID,
        paint: {
          'line-color': '#FF7900',
          'line-width': 1.5,
          'line-opacity': 0.45,
          'line-dasharray': [4, 4],
        },
      });
    }

    // 5. Live recorded GPS movement trail
    const trailData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        curTrail.length >= 2
          ? [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'LineString',
                  coordinates: curTrail.map((p) => [p.lon, p.lat]),
                },
              },
            ]
          : [],
    };
    const existingTrailSource = map.getSource(TRAIL_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingTrailSource) {
      existingTrailSource.setData(trailData);
    } else {
      map.addSource(TRAIL_SOURCE_ID, { type: 'geojson', data: trailData });
      map.addLayer({
        id: 'flp-movement-trail-casing',
        type: 'line',
        source: TRAIL_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#050506',
          'line-width': 6,
          'line-opacity': 0.75,
        },
      });
      map.addLayer({
        id: 'flp-movement-trail-line',
        type: 'line',
        source: TRAIL_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#38BDF8',
          'line-width': 3.2,
          'line-opacity': 0.92,
        },
      });
    }

    // 6. Nearby 5 km places (filtered by active N/S/E/W quadrant)
    const visiblePlaces =
      curQuad === 'ALL'
        ? curPlaces
        : curPlaces.filter((p) => p.quadrant === curQuad);
    const placesData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: visiblePlaces.map((p) => ({
        type: 'Feature',
        properties: {
          id: p.id,
          name: p.name,
          quadrant: p.quadrant,
          selected: p.id === curSelectedId ? 1 : 0,
        },
        geometry: {
          type: 'Point',
          coordinates: [p.lon, p.lat],
        },
      })),
    };
    const existingPlacesSource = map.getSource(PLACES_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingPlacesSource) {
      existingPlacesSource.setData(placesData);
    } else {
      map.addSource(PLACES_SOURCE_ID, { type: 'geojson', data: placesData });
      map.addLayer({
        id: 'flp-nearby-places-circles',
        type: 'circle',
        source: PLACES_SOURCE_ID,
        paint: {
          'circle-radius': ['case', ['==', ['get', 'selected'], 1], 9, 6],
          'circle-color': ['case', ['==', ['get', 'selected'], 1], '#FF7900', '#0F172A'],
          'circle-stroke-width': 2,
          'circle-stroke-color': ['case', ['==', ['get', 'selected'], 1], '#FFFFFF', '#38BDF8'],
        },
      });
      // Only add MapLibre symbol text labels when the active style defines a glyphs URL.
      // Raster styles without glyphs would otherwise throw and abort subsequent layers.
      if (map.getStyle()?.glyphs) {
        map.addLayer({
          id: 'flp-nearby-places-labels',
          type: 'symbol',
          source: PLACES_SOURCE_ID,
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 11,
            'text-offset': [0, 1.3],
            'text-anchor': 'top',
            'text-optional': true,
          },
          paint: {
            'text-color': '#E2E8F0',
            'text-halo-color': '#050506',
            'text-halo-width': 1.5,
          },
        });
      }
      map.on('click', 'flp-nearby-places-circles', (e) => {
        const feat = e.features?.[0];
        const id = feat?.properties?.id;
        if (!id) return;
        const found = latestDataRef.current.nearbyPlaces.find((p) => p.id === id);
        if (found) callbacksRef.current.onSelectPlace?.(found);
      });
      map.on('mouseenter', 'flp-nearby-places-circles', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'flp-nearby-places-circles', () => {
        map.getCanvas().style.cursor = '';
      });
    }
  }, []);

  // Initialize MapLibre instance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let map: maplibregl.Map;
    try {
      const initialStyle =
        MAP_STYLES.find((s) => s.id === activeStyleRef.current) || MAP_STYLES[0];
      const styleToUse =
        typeof navigator !== 'undefined' && !navigator.onLine
          ? OFFLINE_OBSIDIAN_STYLE
          : initialStyle.style;

      map = new maplibregl.Map({
        container,
        style: styleToUse,
        center: initialCenterRef.current,
        zoom: initialZoomRef.current,
        pitch: 45,
        minZoom: 5,
        maxZoom: 19,
        attributionControl: false,
      });

      map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        'bottom-right'
      );
    } catch (err: any) {
      queueMicrotask(() => {
        setWebglError(
          err?.message || 'WebGL map rendering is unavailable on this device.'
        );
      });
      return;
    }

    mapRef.current = map;

    const baseEl = buildBaseMarkerElement(initialBaseLabelRef.current);
    baseElRef.current = baseEl;
    baseMarkerRef.current = new maplibregl.Marker({
      element: baseEl,
      anchor: 'bottom',
    })
      .setLngLat(initialCenterRef.current)
      .addTo(map);

    const ownerEl = buildOwnerMarkerElement();
    ownerMarkerRef.current = new maplibregl.Marker({
      element: ownerEl,
      rotationAlignment: 'map',
    })
      .setLngLat(initialCenterRef.current)
      .addTo(map);

    const dogEl = buildDogMarkerElement(
      initialDogMetaRef.current.name,
      initialDogMetaRef.current.photoUrl
    );
    dogElRef.current = dogEl;
    dogMarkerRef.current = new maplibregl.Marker({
      element: dogEl,
      anchor: 'center',
    })
      .setLngLat(initialCenterRef.current)
      .addTo(map);

    map.on('style.load', () => {
      styleReadyRef.current = true;
      callbacksRef.current.onTileStatusChange(false);
      const currentStyle =
        MAP_STYLES.find((s) => s.id === activeStyleRef.current) || MAP_STYLES[0];
      ensure3dBuildingsLayer(map, currentStyle.isDark);
      syncGeoJsonLayers(map);
    });

    map.on('data', (e) => {
      if (e.dataType === 'source' && e.isSourceLoaded) {
        callbacksRef.current.onTileStatusChange(false);
      }
    });

    map.on('error', (e) => {
      const msg = String(e?.error?.message || '');
      if (msg.includes('AbortError') || msg.includes('glyphs') || msg.includes('sprite')) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        callbacksRef.current.onTileStatusChange(true);
        if (!styleReadyRef.current && !fallbackAppliedRef.current) {
          fallbackAppliedRef.current = true;
          try {
            map.setStyle(OFFLINE_OBSIDIAN_STYLE);
          } catch {
            // Ignore secondary style error
          }
        }
      }
    });

    map.on('dragstart', () => {
      if (!programmaticMoveRef.current) {
        callbacksRef.current.onUserPan();
      }
    });

    map.on('zoomend', () => {
      if (!programmaticMoveRef.current) {
        callbacksRef.current.onZoomChange(Math.round(map.getZoom() * 10) / 10);
      }
    });

    map.on('rotate', () => {
      callbacksRef.current.onBearingChange(map.getBearing());
    });

    return () => {
      styleReadyRef.current = false;
      baseMarkerRef.current?.remove();
      ownerMarkerRef.current?.remove();
      dogMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [syncGeoJsonLayers]);

  // Update GeoJSON sources when track, route, trail, radius, places, or owner fix changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    syncGeoJsonLayers(map);
  }, [
    gpxTrack,
    activeRoute,
    ownerFix,
    baseCoords,
    discoveryRadiusM,
    movementTrail,
    nearbyPlaces,
    activeQuadrant,
    selectedPlaceId,
    syncGeoJsonLayers,
  ]);

  // Update marker coordinates & visual states
  useEffect(() => {
    const baseMarker = baseMarkerRef.current;
    if (baseMarker && baseCoords) {
      baseMarker.setLngLat([baseCoords.lon, baseCoords.lat]);
      baseMarker.getElement().style.display = 'flex';
      const label = baseElRef.current?.querySelector('.flp-base-label');
      if (label) label.textContent = baseLabel;
    } else if (baseMarker) {
      baseMarker.getElement().style.display = 'none';
    }

    const ownerMarker = ownerMarkerRef.current;
    if (ownerMarker && ownerFix) {
      ownerMarker.setLngLat([ownerFix.lon, ownerFix.lat]);
      const puckHeading =
        movementHeadingDeg ??
        (ownerFix.bearingDeg && ownerFix.bearingDeg > 0 ? ownerFix.bearingDeg : null) ??
        compassHeadingDeg ??
        0;
      ownerMarker.setRotation(puckHeading);
      ownerMarker.getElement().style.display = 'block';
    } else if (ownerMarker) {
      ownerMarker.getElement().style.display = 'none';
    }

    const dogMarker = dogMarkerRef.current;
    if (dogMarker && dogTelemetry) {
      dogMarker.setLngLat([dogTelemetry.lon, dogTelemetry.lat]);
      dogMarker.getElement().style.display = 'flex';
      const el = dogElRef.current;
      if (el) {
        el.classList.toggle('is-stale', dogTelemetry.freshness !== 'live');
        const label = el.querySelector('.flp-dog-label');
        if (label) label.textContent = dogTelemetry.dogName;
      }
    } else if (dogMarker) {
      dogMarker.getElement().style.display = 'none';
    }
  }, [ownerFix, baseCoords, baseLabel, dogTelemetry]);

  // Sync manual zoom slider/buttons
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (Math.abs(map.getZoom() - zoom) > 0.15) {
      programmaticMoveRef.current = true;
      map.easeTo({ zoom, duration: 250 });
      window.setTimeout(() => {
        programmaticMoveRef.current = false;
      }, 280);
    }
  }, [zoom]);

  const ownerLat = ownerFix?.lat;
  const ownerLon = ownerFix?.lon;
  const ownerBearing = ownerFix?.bearingDeg;
  const baseLat = baseCoords?.lat;
  const baseLon = baseCoords?.lon;
  const selectedPlace = selectedPlaceId
    ? nearbyPlaces.find((p) => p.id === selectedPlaceId) || null
    : null;
  const destLat = selectedPlace?.lat ?? dogTelemetry?.lat;
  const destLon = selectedPlace?.lon ?? dogTelemetry?.lon;

  // Follow camera & view mode (north / heading / behind bike-chase camera)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || followTarget === 'free') return;

    const currentBearing = map.getBearing();
    const targetBearing = shortestBearingTarget(currentBearing, 0);

    const targetPitch = tripperDashMode ? 55 : isTracking ? 45 : selectedPlace ? 45 : 35;
    const chasePadding = tripperDashMode
      ? { top: 100, bottom: 230, left: 0, right: 0 }
      : { top: 0, bottom: 0, left: 0, right: 0 };
    const neutralPadding = { top: 0, bottom: 0, left: 0, right: 0 };
    const animDuration = tripperDashMode && isTracking ? 780 : isTracking ? 650 : 450;

    programmaticMoveRef.current = true;

    if (followTarget === 'base' && baseLat != null && baseLon != null) {
      map.easeTo({
        center: [baseLon, baseLat],
        bearing: targetBearing,
        pitch: targetPitch,
        padding: neutralPadding,
        duration: 450,
      });
    } else if (
      followTarget === 'both' &&
      ownerLat != null &&
      ownerLon != null &&
      destLat != null &&
      destLon != null
    ) {
      if (viewMode === 'north') {
        const bounds = new maplibregl.LngLatBounds();
        bounds.extend([ownerLon, ownerLat]);
        bounds.extend([destLon, destLat]);
        map.fitBounds(bounds, {
          padding: { top: 130, bottom: 215, left: 64, right: 80 },
          maxZoom: 16.5,
          duration: 500,
        });
      } else {
        map.easeTo({
          center: [ownerLon, ownerLat],
          bearing: targetBearing,
          pitch: targetPitch,
          zoom: tripperDashMode ? Math.max(map.getZoom(), 16.5) : map.getZoom(),
          padding: tripperDashMode ? chasePadding : neutralPadding,
          easing: isTracking ? (t) => t : (t) => t * (2 - t),
          duration: animDuration,
        });
      }
    } else if (followTarget === 'owner' && ownerLat != null && ownerLon != null) {
      const targetZoom =
        tripperDashMode
          ? Math.max(map.getZoom(), 17.2)
          : isTracking || selectedPlace
            ? Math.max(map.getZoom(), 16.8)
            : map.getZoom();
      map.easeTo({
        center: [ownerLon, ownerLat],
        bearing: targetBearing,
        pitch: targetPitch,
        zoom: targetZoom,
        padding: tripperDashMode ? chasePadding : neutralPadding,
        easing: isTracking ? (t) => t : (t) => t * (2 - t),
        duration: animDuration,
      });
    } else if (destLat != null && destLon != null) {
      map.easeTo({
        center: [destLon, destLat],
        bearing: viewMode === 'north' ? 0 : shortestBearingTarget(currentBearing, dogTelemetry?.bearingDeg ?? 0),
        pitch: targetPitch,
        duration: 450,
      });
    } else if (baseLat != null && baseLon != null) {
      map.easeTo({
        center: [baseLon, baseLat],
        bearing: 0,
        pitch: 0,
        padding: neutralPadding,
        duration: 450,
      });
    }

    const timer = window.setTimeout(() => {
      programmaticMoveRef.current = false;
    }, animDuration + 80);
    return () => window.clearTimeout(timer);
  }, [
    followTarget,
    viewMode,
    recenterSignal,
    ownerLat,
    ownerLon,
    ownerBearing,
    movementHeadingDeg,
    compassHeadingDeg,
    isTracking,
    tripperDashMode,
    selectedPlace,
    baseLat,
    baseLon,
    destLat,
    destLon,
    dogTelemetry?.bearingDeg,
  ]);

  if (webglError) {
    return (
      <div className="flp-map-webgl-fallback" role="alert">
        <h2>Interactive Map Unavailable</h2>
        <p>{webglError}</p>
        <p>
          Distance and direction telemetry remain active in the navigation HUD.
        </p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div
        ref={containerRef}
        className="flp-map-canvas"
        role="region"
        aria-label={`Live travel tracker map centered near ${baseLabel}`}
      />
    </div>
  );
};
