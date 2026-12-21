import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  CardinalQuadrant,
  GpsSourceMode,
  NavViewMode,
  NearbyPlace,
  RouteSummary,
  TrackingSessionSummary,
} from '../types/navigation';
import { storageService } from '../services/storageService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DEFAULT_DISCOVERY_RADIUS_M,
  fetchNearbyPlaces,
} from '../services/nearbyPlacesService';
import {
  buildDirectRoute,
  fetchFootRouteWithFallback,
} from '../services/routeGuidanceService';
import {
  MAX_TRAIL_ACCURACY_M,
  useOwnerGpsTracker,
} from '../hooks/useOwnerGpsTracker';
import { haversineMeters, initialBearingDeg } from '../utils/geoNavigation';
import { NavMapCanvas } from '../components/navigation/NavMapCanvas';
import { NavHudOverlay } from '../components/navigation/NavHudOverlay';
import './DogNavigationPage.css';

const VIEW_MODE_ORDER: NavViewMode[] = ['north', 'heading', 'behind'];
const MIN_TRAIL_STEP_M = 5;

/**
 * Full-screen OpenMotoDash-inspired live GPS Travel Tracker.
 * Reuses the existing confirmed base location from `ownerProfile`, watches
 * smartphone GPS via Capacitor Geolocation, discovers 5 km N/S/E/W places
 * via Overpass API, records the movement trail, and provides OSRM routing.
 */
export const DogNavigationPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  // Reuse existing confirmed base location without re-geocoding
  const ownerProfile = useMemo(
    () =>
      user
        ? storageService.getOwnerProfileByUserId(user.id, user.email)
        : null,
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
    return null;
  }, [ownerProfile?.latitude, ownerProfile?.longitude]);

  const baseLabel = useMemo(() => {
    return (
      ownerProfile?.streetOrLocality?.trim() ||
      ownerProfile?.city?.trim() ||
      ownerProfile?.mandalOrMunicipality?.trim() ||
      'Base Location'
    );
  }, [ownerProfile]);

  const baseSubtitle = useMemo(() => {
    const parts = [
      ownerProfile?.mandalOrMunicipality?.trim(),
      ownerProfile?.district?.trim(),
      ownerProfile?.state?.trim(),
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Select your base village in Location';
  }, [ownerProfile]);

  // Tracking session state (real Android phone GPS by default)
  const [ownerGpsMode, setOwnerGpsMode] = useState<GpsSourceMode>('live');
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [sessionStartMs, setSessionStartMs] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [movementTrail, setMovementTrail] = useState<Array<{ lat: number; lon: number }>>([]);
  const [totalTravelledM, setTotalTravelledM] = useState<number>(0);
  const [maxDistFromBaseM, setMaxDistFromBaseM] = useState<number>(0);
  const [sessionSummary, setSessionSummary] = useState<TrackingSessionSummary | null>(null);

  // Explicit Dev/Test simulation movement offset
  const [simStep, setSimStep] = useState<number>(0);
  useEffect(() => {
    if (!isTracking || ownerGpsMode !== 'simulated') return;
    const timer = window.setInterval(() => {
      setSimStep((s) => s + 1);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isTracking, ownerGpsMode]);

  const simulatedStart = useMemo(() => {
    const originLat = baseCoords?.lat ?? 17.385;
    const originLon = baseCoords?.lon ?? 78.4867;
    if (ownerGpsMode !== 'simulated' || simStep === 0) {
      return { lat: originLat, lon: originLon, bearingDeg: 45 };
    }
    const angle = (simStep * 12 * Math.PI) / 180;
    const meters = Math.min(simStep * 35, 1800);
    const dLat = (Math.cos(angle) * meters) / 111_320;
    const dLon = (Math.sin(angle) * meters) / (111_320 * Math.max(0.2, Math.cos((originLat * Math.PI) / 180)));
    return {
      lat: originLat + dLat,
      lon: originLon + dLon,
      bearingDeg: (simStep * 12) % 360,
    };
  }, [baseCoords?.lat, baseCoords?.lon, ownerGpsMode, simStep]);

  const ownerGps = useOwnerGpsTracker({
    mode: ownerGpsMode,
    active: isTracking,
    simulatedStart,
  });

  const effectiveOwnerFix = ownerGps.fix || ownerGps.lastKnownFix;

  // Map view state
  const [viewMode, setViewMode] = useState<NavViewMode>('north');
  const [tripperDashMode, setTripperDashMode] = useState<boolean>(false);
  const [followTarget, setFollowTarget] = useState<'base' | 'both' | 'owner' | 'dog' | 'free'>(
    baseCoords ? 'base' : 'owner'
  );
  const [zoom, setZoom] = useState<number>(13.5);
  const [recenterSignal, setRecenterSignal] = useState<number>(0);
  const [mapBearingDeg, setMapBearingDeg] = useState<number>(0);
  const [offlineTilesWarning, setOfflineTilesWarning] = useState<boolean>(false);

  // Nearby 5 km places (N / S / E / W)
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState<boolean>(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [nearbyPanelOpen, setNearbyPanelOpen] = useState<boolean>(false);
  const [activeQuadrant, setActiveQuadrant] = useState<CardinalQuadrant | 'ALL'>('ALL');
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [activeRoute, setActiveRoute] = useState<RouteSummary | null>(null);
  const nearbyAbortRef = useRef<AbortController | null>(null);

  const loadNearby = useCallback(
    async (coords: { lat: number; lon: number }) => {
      nearbyAbortRef.current?.abort();
      const controller = new AbortController();
      nearbyAbortRef.current = controller;
      setNearbyLoading(true);
      setNearbyError(null);
      const res = await fetchNearbyPlaces(
        coords.lat,
        coords.lon,
        DEFAULT_DISCOVERY_RADIUS_M,
        controller.signal,
        baseLabel,
        ownerProfile?.state,
        ownerProfile?.district
      );
      if (controller.signal.aborted) return;
      setNearbyPlaces(res.places);
      setNearbyError(res.error);
      setNearbyLoading(false);
    },
    [baseLabel, ownerProfile?.state, ownerProfile?.district]
  );

  // Load cached/live nearby places once per confirmed base location
  useEffect(() => {
    if (!baseCoords) return;
    void loadNearby(baseCoords);
    return () => {
      nearbyAbortRef.current?.abort();
    };
  }, [baseCoords?.lat, baseCoords?.lon, loadNearby]);

  // Session duration timer
  useEffect(() => {
    if (!isTracking || sessionStartMs == null) return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - sessionStartMs) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isTracking, sessionStartMs]);

  // Record movement trail & accumulate distance with accuracy noise filtering
  const lastTrailPointRef = useRef<{ lat: number; lon: number } | null>(null);
  useEffect(() => {
    if (!isTracking || !ownerGps.fix) return;
    const { lat, lon, accuracyM } = ownerGps.fix;

    // Ignore noisy GPS fixes when building the trail & distance total
    if (accuracyM != null && accuracyM > MAX_TRAIL_ACCURACY_M && lastTrailPointRef.current) {
      return;
    }

    const prev = lastTrailPointRef.current;
    if (!prev) {
      lastTrailPointRef.current = { lat, lon };
      setMovementTrail([{ lat, lon }]);
    } else {
      const stepM = haversineMeters(prev.lat, prev.lon, lat, lon);
      const minStep = accuracyM != null && accuracyM <= 15 ? 3 : MIN_TRAIL_STEP_M;
      if (stepM >= minStep) {
        lastTrailPointRef.current = { lat, lon };
        setMovementTrail((pts) => [...pts, { lat, lon }]);
        setTotalTravelledM((d) => d + stepM);
      }
    }

    if (baseCoords) {
      const fromBase = haversineMeters(baseCoords.lat, baseCoords.lon, lat, lon);
      setMaxDistFromBaseM((prevMax) => Math.max(prevMax, fromBase));
    }
  }, [isTracking, ownerGps.fix, baseCoords]);

  // Compute distance & bearing from fixed base coordinates
  const distanceFromBaseM = useMemo(() => {
    if (!baseCoords || !effectiveOwnerFix) return null;
    return haversineMeters(
      baseCoords.lat,
      baseCoords.lon,
      effectiveOwnerFix.lat,
      effectiveOwnerFix.lon
    );
  }, [baseCoords, effectiveOwnerFix]);

  const bearingFromBaseDeg = useMemo(() => {
    if (!baseCoords || !effectiveOwnerFix) return null;
    if (distanceFromBaseM != null && distanceFromBaseM < 5) return null;
    return initialBearingDeg(
      baseCoords.lat,
      baseCoords.lon,
      effectiveOwnerFix.lat,
      effectiveOwnerFix.lon
    );
  }, [baseCoords, effectiveOwnerFix, distanceFromBaseM]);

  // Compute route when a nearby destination is selected
  const originForRoute = effectiveOwnerFix
    ? { lat: effectiveOwnerFix.lat, lon: effectiveOwnerFix.lon }
    : baseCoords;

  const directToDestM = useMemo(() => {
    if (!originForRoute || !selectedPlace) return null;
    return haversineMeters(
      originForRoute.lat,
      originForRoute.lon,
      selectedPlace.lat,
      selectedPlace.lon
    );
  }, [originForRoute?.lat, originForRoute?.lon, selectedPlace]);

  // Automatically detect destination arrival and stop tracking
  const hasArrivedRef = useRef<boolean>(false);
  useEffect(() => {
    hasArrivedRef.current = false;
  }, [selectedPlace?.id]);

  useEffect(() => {
    if (
      !isTracking ||
      !selectedPlace ||
      !ownerGps.fix ||
      directToDestM == null ||
      directToDestM > 35 ||
      hasArrivedRef.current
    ) {
      return;
    }
    hasArrivedRef.current = true;
    const destName = selectedPlace.name;
    void (async () => {
      await ownerGps.stopLiveGps();
      const endedAtMs = Date.now();
      const startedAtMs = sessionStartMs ?? endedAtMs;
      setIsTracking(false);
      setTripperDashMode(false);
      setSessionSummary({
        startedAtMs,
        endedAtMs,
        durationSec: Math.max(elapsedSec, Math.floor((endedAtMs - startedAtMs) / 1000)),
        totalDistanceM: totalTravelledM,
        maxDistanceFromBaseM: maxDistFromBaseM,
        pointCount: movementTrail.length,
      });
      showToast(`Destination reached! You arrived at ${destName}.`, 'success');
    })();
  }, [
    isTracking,
    selectedPlace,
    ownerGps.fix,
    directToDestM,
    ownerGps.stopLiveGps,
    sessionStartMs,
    elapsedSec,
    totalTravelledM,
    maxDistFromBaseM,
    movementTrail.length,
    showToast,
  ]);

  useEffect(() => {
    if (!selectedPlace || !originForRoute) {
      setActiveRoute(null);
      return;
    }
    const direct = buildDirectRoute(
      originForRoute.lat,
      originForRoute.lon,
      selectedPlace.lat,
      selectedPlace.lon
    );
    setActiveRoute((prev) => prev || direct);

    const controller = new AbortController();
    fetchFootRouteWithFallback(
      originForRoute.lat,
      originForRoute.lon,
      selectedPlace.lat,
      selectedPlace.lon,
      controller.signal
    ).then((summary) => {
      if (!controller.signal.aborted) {
        setActiveRoute(summary);
      }
    });

    return () => controller.abort();
  }, [originForRoute?.lat, originForRoute?.lon, selectedPlace]);

  const handleStartTracking = async () => {
    setSessionSummary(null);
    setMovementTrail([]);
    setTotalTravelledM(0);
    setMaxDistFromBaseM(0);
    setElapsedSec(0);
    setSimStep(0);
    lastTrailPointRef.current = null;
    hasArrivedRef.current = false;
    const now = Date.now();
    setSessionStartMs(now);
    setIsTracking(true);
    setViewMode('north');
    setFollowTarget('owner');
    setZoom((z) => (z < 16.8 ? 17 : z));
    setRecenterSignal((n) => n + 1);

    if (ownerGpsMode === 'live') {
      const ok = await ownerGps.requestAndStartLiveGps();
      if (!ok) {
        showToast('Location permission or GPS is required for live tracking.', 'warning');
      } else {
        showToast('Live GPS tracking started', 'success');
      }
    } else {
      showToast('Started Dev Simulation mode', 'info');
    }
  };

  const handleStopTracking = async () => {
    await ownerGps.stopLiveGps();
    const endedAtMs = Date.now();
    const startedAtMs = sessionStartMs ?? endedAtMs;
    setIsTracking(false);
    setSessionSummary({
      startedAtMs,
      endedAtMs,
      durationSec: Math.max(elapsedSec, Math.floor((endedAtMs - startedAtMs) / 1000)),
      totalDistanceM: totalTravelledM,
      maxDistanceFromBaseM: maxDistFromBaseM,
      pointCount: movementTrail.length,
    });
    showToast('Tracking stopped. Session summary saved.', 'info');
  };

  const handleToggleSimMode = () => {
    if (ownerGpsMode === 'live') {
      setOwnerGpsMode('simulated');
      setSimStep(0);
      showToast('Dev Test Mode enabled (simulated coordinates)', 'info');
    } else {
      setOwnerGpsMode('live');
      showToast('Switched to real phone GPS mode', 'info');
    }
  };

  const handleRecenter = () => {
    if (selectedPlace && effectiveOwnerFix) {
      setFollowTarget('both');
    } else if (isTracking && effectiveOwnerFix) {
      setFollowTarget('owner');
    } else if (baseCoords) {
      setFollowTarget('base');
    } else {
      setFollowTarget('owner');
    }
    setRecenterSignal((n) => n + 1);
  };

  const handleCycleViewMode = () => {
    const idx = VIEW_MODE_ORDER.indexOf(viewMode);
    const next = VIEW_MODE_ORDER[(idx + 1) % VIEW_MODE_ORDER.length];
    setViewMode(next);
    if (followTarget === 'free') setFollowTarget('owner');
    setRecenterSignal((n) => n + 1);
  };

  const handleNavigateToPlace = (place: NearbyPlace) => {
    setSelectedPlace(place);
    setNearbyPanelOpen(false);
    setTripperDashMode(true);
    setViewMode('north');
    setFollowTarget('owner');
    setZoom((z) => (z < 17 ? 17.2 : z));
    setRecenterSignal((n) => n + 1);
    if (!isTracking) {
      void handleStartTracking();
    } else {
      showToast(`Tripper Dash navigating to ${place.name}`, 'success');
    }
  };

  const handleStartNavigationRide = async () => {
    setTripperDashMode(true);
    setViewMode('north');
    setFollowTarget('owner');
    setZoom((z) => (z < 17 ? 17.2 : z));
    setRecenterSignal((n) => n + 1);
    if (!isTracking) {
      await handleStartTracking();
    } else {
      showToast('Tripper Dash active — following your movement', 'success');
    }
  };

  const handleToggleTripperDash = () => {
    const next = !tripperDashMode;
    setTripperDashMode(next);
    if (next) {
      setViewMode('north');
      setFollowTarget('owner');
      setZoom((z) => (z < 17 ? 17.2 : z));
      setRecenterSignal((n) => n + 1);
      showToast('Tripper Dash mode ON', 'success');
    } else {
      setViewMode('north');
      setFollowTarget(isTracking ? 'owner' : baseCoords ? 'base' : 'owner');
      setZoom(14.5);
      setRecenterSignal((n) => n + 1);
      showToast('Tripper Dash mode OFF', 'info');
    }
  };

  const handleResetTracker = async () => {
    await ownerGps.stopLiveGps();
    setIsTracking(false);
    setTripperDashMode(false);
    setSessionStartMs(null);
    setElapsedSec(0);
    setSimStep(0);
    setMovementTrail([]);
    setTotalTravelledM(0);
    setMaxDistFromBaseM(0);
    setSessionSummary(null);
    setSelectedPlace(null);
    setActiveRoute(null);
    setActiveQuadrant('ALL');
    setNearbyPanelOpen(false);
    lastTrailPointRef.current = null;
    hasArrivedRef.current = false;
    setViewMode('north');
    setFollowTarget(baseCoords ? 'base' : 'owner');
    setZoom(13.5);
    setRecenterSignal((n) => n + 1);
    showToast('Travel Tracker reset to base location', 'info');
  };

  const handleExitNavigation = () => {
    setSelectedPlace(null);
    setActiveRoute(null);
    setTripperDashMode(false);
    setFollowTarget(isTracking ? 'owner' : 'base');
    setRecenterSignal((n) => n + 1);
  };

  const handleBack = () => {
    if (window.history.length > 2) navigate(-1);
    else navigate('/homepage');
  };

  return (
    <main className="flp-nav-page">
      <NavMapCanvas
        ownerFix={effectiveOwnerFix}
        baseCoords={baseCoords}
        baseLabel={baseLabel}
        discoveryRadiusM={DEFAULT_DISCOVERY_RADIUS_M}
        movementTrail={movementTrail}
        nearbyPlaces={nearbyPlaces}
        activeQuadrant={activeQuadrant}
        selectedPlaceId={selectedPlace?.id ?? null}
        onSelectPlace={handleNavigateToPlace}
        activeRoute={activeRoute}
        viewMode={viewMode}
        tripperDashMode={tripperDashMode}
        followTarget={followTarget}
        zoom={zoom}
        recenterSignal={recenterSignal}
        movementHeadingDeg={ownerGps.movementHeadingDeg}
        compassHeadingDeg={ownerGps.compassHeadingDeg}
        isTracking={isTracking}
        onUserPan={() => setFollowTarget('free')}
        onZoomChange={(z) => setZoom(z)}
        onBearingChange={(b) => setMapBearingDeg(b)}
        onTileStatusChange={(warn) => setOfflineTilesWarning(warn)}
      />

      <NavHudOverlay
        baseLabel={baseLabel}
        baseState={ownerProfile?.state?.trim() || ''}
        baseDistrict={ownerProfile?.district?.trim() || ''}
        baseMandal={ownerProfile?.mandalOrMunicipality?.trim() || ''}
        baseSubtitle={baseSubtitle}
        hasBaseCoords={baseCoords != null}
        mapRefLat={effectiveOwnerFix?.lat ?? baseCoords?.lat ?? 17.385}
        ownerFix={effectiveOwnerFix}
        ownerGpsMode={ownerGpsMode}
        ownerGpsError={ownerGps.errorMessage}
        ownerGpsStale={ownerGps.isStale}
        isTracking={isTracking}
        elapsedSec={elapsedSec}
        distanceFromBaseM={distanceFromBaseM}
        bearingFromBaseDeg={bearingFromBaseDeg}
        movementHeadingDeg={ownerGps.movementHeadingDeg}
        compassHeadingDeg={ownerGps.compassHeadingDeg}
        totalTravelledM={totalTravelledM}
        sessionSummary={sessionSummary}
        nearbyPlaces={nearbyPlaces}
        nearbyLoading={nearbyLoading}
        nearbyError={nearbyError}
        nearbyPanelOpen={nearbyPanelOpen}
        activeQuadrant={activeQuadrant}
        selectedPlace={selectedPlace}
        activeRoute={activeRoute}
        directToDestM={directToDestM}
        viewMode={viewMode}
        tripperDashMode={tripperDashMode}
        followTarget={followTarget}
        zoom={zoom}
        mapBearingDeg={mapBearingDeg}
        offlineTilesWarning={offlineTilesWarning}
        onBack={handleBack}
        onEditBaseLocation={() => navigate('/location')}
        onZoomIn={() => setZoom((z) => Math.min(19, Math.round((z + 1) * 10) / 10))}
        onZoomOut={() => setZoom((z) => Math.max(5, Math.round((z - 1) * 10) / 10))}
        onRecenter={handleRecenter}
        onCycleViewMode={handleCycleViewMode}
        onStartTracking={() => {
          void handleStartTracking();
        }}
        onStopTracking={() => {
          void handleStopTracking();
        }}
        onToggleSimMode={handleToggleSimMode}
        onToggleNearbyPanel={() => setNearbyPanelOpen((o) => !o)}
        onRefreshNearby={() => {
          if (baseCoords) void loadNearby(baseCoords);
        }}
        onSelectQuadrant={setActiveQuadrant}
        onNavigateToPlace={handleNavigateToPlace}
        onStartNavigationRide={() => {
          void handleStartNavigationRide();
        }}
        onToggleTripperDash={handleToggleTripperDash}
        onResetTracker={() => {
          void handleResetTracker();
        }}
        onExitNavigation={handleExitNavigation}
        onDismissSummary={() => setSessionSummary(null)}
      />
    </main>
  );
};
