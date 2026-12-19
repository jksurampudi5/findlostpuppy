import React from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Footprints,
  MapPin,
  Minus,
  Navigation,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Route,
  Square,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  CardinalQuadrant,
  GpsFix,
  GpsSourceMode,
  NavViewMode,
  NearbyPlace,
  RouteSummary,
  TrackingSessionSummary,
} from '../../types/navigation';
import {
  formatCardinalDirection,
  formatDistance,
  formatEta,
  pickScaleBarStep,
} from '../../utils/geoNavigation';

interface NavHudOverlayProps {
  baseLabel: string;
  baseState: string;
  baseDistrict: string;
  baseMandal: string;
  baseSubtitle: string;
  hasBaseCoords: boolean;
  mapRefLat: number;
  ownerFix: GpsFix | null;
  ownerGpsMode: GpsSourceMode;
  ownerGpsError: string | null;
  ownerGpsStale: boolean;
  isTracking: boolean;
  elapsedSec: number;
  distanceFromBaseM: number | null;
  bearingFromBaseDeg: number | null;
  movementHeadingDeg: number | null;
  compassHeadingDeg: number | null;
  totalTravelledM: number;
  sessionSummary: TrackingSessionSummary | null;
  nearbyPlaces: NearbyPlace[];
  nearbyLoading: boolean;
  nearbyError: string | null;
  nearbyPanelOpen: boolean;
  activeQuadrant: CardinalQuadrant | 'ALL';
  selectedPlace: NearbyPlace | null;
  activeRoute: RouteSummary | null;
  directToDestM: number | null;
  viewMode: NavViewMode;
  followTarget: 'base' | 'both' | 'owner' | 'dog' | 'free';
  zoom: number;
  mapBearingDeg: number;
  offlineTilesWarning: boolean;
  onBack: () => void;
  onEditBaseLocation: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRecenter: () => void;
  onCycleViewMode: () => void;
  onStartTracking: () => void;
  onStopTracking: () => void;
  onToggleSimMode: () => void;
  onToggleNearbyPanel: () => void;
  onRefreshNearby: () => void;
  onSelectQuadrant: (q: CardinalQuadrant | 'ALL') => void;
  onNavigateToPlace: (place: NearbyPlace) => void;
  onExitNavigation: () => void;
  onDismissSummary: () => void;
}

const VIEW_MODE_LABELS: Record<NavViewMode, string> = {
  north: 'North Up',
  heading: 'Heading Up',
  behind: 'Behind View',
};

const QUADRANT_TABS: Array<CardinalQuadrant | 'ALL'> = [
  'ALL',
  'NORTH',
  'SOUTH',
  'EAST',
  'WEST',
];

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
}

export const NavHudOverlay: React.FC<NavHudOverlayProps> = ({
  baseLabel,
  baseState: _baseState,
  baseDistrict: _baseDistrict,
  baseMandal: _baseMandal,
  baseSubtitle: _baseSubtitle,
  hasBaseCoords,
  mapRefLat,
  ownerFix,
  ownerGpsMode,
  ownerGpsError,
  ownerGpsStale,
  isTracking,
  elapsedSec,
  distanceFromBaseM,
  bearingFromBaseDeg,
  movementHeadingDeg,
  compassHeadingDeg,
  totalTravelledM,
  sessionSummary,
  nearbyPlaces,
  nearbyLoading,
  nearbyError,
  nearbyPanelOpen,
  activeQuadrant,
  selectedPlace,
  activeRoute,
  directToDestM,
  viewMode,
  followTarget,
  zoom,
  mapBearingDeg,
  offlineTilesWarning,
  onBack,
  onEditBaseLocation,
  onZoomIn,
  onZoomOut,
  onRecenter,
  onCycleViewMode,
  onStartTracking,
  onStopTracking,
  onToggleSimMode,
  onToggleNearbyPanel,
  onRefreshNearby,
  onSelectQuadrant,
  onNavigateToPlace,
  onExitNavigation,
  onDismissSummary,
}) => {
  const [detailsOpen, setDetailsOpen] = React.useState<boolean>(true);
  const scaleStep = pickScaleBarStep(mapRefLat, zoom, 80);

  // When actively navigating to a destination, collapse details automatically for full-screen map
  React.useEffect(() => {
    if (selectedPlace) {
      setDetailsOpen(false);
    }
  }, [selectedPlace?.id]);

  const filteredPlaces =
    activeQuadrant === 'ALL'
      ? nearbyPlaces
      : nearbyPlaces.filter((p) => p.quadrant === activeQuadrant);

  const nearestByQuadrant: Record<CardinalQuadrant, NearbyPlace | null> = {
    NORTH: nearbyPlaces.find((p) => p.quadrant === 'NORTH') || null,
    SOUTH: nearbyPlaces.find((p) => p.quadrant === 'SOUTH') || null,
    EAST: nearbyPlaces.find((p) => p.quadrant === 'EAST') || null,
    WEST: nearbyPlaces.find((p) => p.quadrant === 'WEST') || null,
  };

  const CARDINAL_ORDER: CardinalQuadrant[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
  const formatMeters = (m: number) => `${Math.round(m)} m`;

  const statusTone = isTracking
    ? ownerGpsMode === 'simulated'
      ? 'is-delayed'
      : ownerGpsStale
        ? 'is-stale'
        : 'is-live'
    : 'is-idle';

  const statusLabel = isTracking
    ? ownerGpsMode === 'simulated'
      ? 'DEV SIM'
      : ownerGpsStale
        ? 'STALE'
        : 'TRACKING'
    : 'READY';

  return (
    <div className="flp-nav-hud" aria-label="Travel Tracker Controls and Telemetry">
      {/* TOP BAR — Hidden while navigating so the map stays 100% full screen */}
      {!selectedPlace ? (
        <header className="flp-hud-top-bar">
          <div className="flp-hud-top-left">
            <button
              type="button"
              className="flp-hud-icon-btn"
              onClick={onBack}
              aria-label="Go back"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <div className="flp-compact-base-pill">
              <MapPin size={14} className="flp-base-icon" aria-hidden="true" />
              <span className="flp-compact-base-name">{baseLabel}</span>
              <span className={`flp-signal-pill ${statusTone}`} aria-live="polite">
                <Radio size={10} aria-hidden="true" />
                <span>{statusLabel}</span>
              </span>
              <button
                type="button"
                className="flp-mini-icon-btn"
                onClick={onRefreshNearby}
                disabled={nearbyLoading || !hasBaseCoords}
                title="Reload nearby villages"
                aria-label="Reload nearby villages"
              >
                <RefreshCw size={13} className={nearbyLoading ? 'is-spinning' : ''} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="flp-inline-link-btn"
                onClick={onEditBaseLocation}
              >
                Edit
              </button>
            </div>
          </div>

          <div className="flp-hud-top-right">
            <div
              className="flp-compass-bubble"
              title={`Map bearing ${Math.round(mapBearingDeg)}°`}
              aria-label={`Compass north indicator, map rotated ${Math.round(mapBearingDeg)} degrees`}
            >
              <div
                className="flp-compass-rotor"
                style={{ transform: `rotate(${-mapBearingDeg}deg)` }}
              >
                <span className="flp-compass-n">N</span>
                <span className="flp-compass-needle-north" />
                <span className="flp-compass-needle-south" />
              </div>
            </div>
          </div>
        </header>
      ) : (
        <div className="flp-hud-nav-spacer" />
      )}

      {/* STATUS BANNERS */}
      <div className="flp-hud-notices" aria-live="polite">
        {!hasBaseCoords && (
          <div className="flp-notice-pill is-amber">
            <span>No saved base coordinates yet. Tap Change to confirm your base village.</span>
          </div>
        )}
        {offlineTilesWarning && (
          <div className="flp-notice-pill is-amber">
            <WifiOff size={14} aria-hidden="true" />
            <span>Map tiles unavailable offline — showing trail & markers</span>
          </div>
        )}
        {ownerGpsError && isTracking && ownerGpsMode === 'live' && (
          <div className="flp-notice-pill is-amber">
            <span>{ownerGpsError}</span>
          </div>
        )}
        {ownerGpsStale && isTracking && ownerGpsMode === 'live' && (
          <div className="flp-notice-pill is-red">
            <span>GPS signal stale — showing last known position</span>
          </div>
        )}
        {selectedPlace && (
          <div className="flp-nav-active-banner" role="region" aria-label="Active navigation">
            <div className="flp-nav-active-info">
              <Route size={15} className="flp-base-icon" aria-hidden="true" />
              <div>
                <strong>{selectedPlace.name}</strong>
                <span>
                  {activeRoute
                    ? activeRoute.source === 'osrm'
                      ? `${formatDistance(activeRoute.distanceM)} road • ${formatEta(activeRoute.etaSeconds)}`
                      : `${formatDistance(activeRoute.distanceM)} direct • ${formatEta(activeRoute.etaSeconds)}`
                    : 'Calculating route...'}
                  {directToDestM != null && activeRoute?.source === 'osrm'
                    ? ` (straight ${formatDistance(directToDestM)})`
                    : ''}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="flp-exit-nav-btn"
              onClick={onExitNavigation}
              aria-label="Exit destination navigation"
            >
              <X size={14} aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        )}
      </div>

      {/* NEARBY 5 KM PLACES DRAWER */}
      {nearbyPanelOpen && (
        <aside className="flp-nearby-drawer" aria-label="Nearby places within 5 kilometers">
          <div className="flp-nearby-header">
            <div>
              <strong>5 km Nearby Places</strong>
              <span className="flp-nearby-count">
                {nearbyLoading ? 'Loading...' : `${filteredPlaces.length} shown`}
              </span>
            </div>
            <div className="flp-nearby-header-actions">
              <button
                type="button"
                className="flp-mini-icon-btn"
                onClick={onRefreshNearby}
                disabled={nearbyLoading}
                aria-label="Refresh nearby places"
              >
                <RefreshCw size={14} className={nearbyLoading ? 'is-spinning' : ''} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="flp-mini-icon-btn"
                onClick={onToggleNearbyPanel}
                aria-label="Close nearby places panel"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flp-quadrant-tabs" role="tablist" aria-label="Filter by direction">
            {QUADRANT_TABS.map((q) => {
              const count =
                q === 'ALL'
                  ? nearbyPlaces.length
                  : nearbyPlaces.filter((p) => p.quadrant === q).length;
              return (
                <button
                  key={q}
                  type="button"
                  role="tab"
                  aria-selected={activeQuadrant === q}
                  className={`flp-quadrant-tab ${activeQuadrant === q ? 'is-active' : ''}`}
                  onClick={() => onSelectQuadrant(q)}
                >
                  {q === 'ALL' ? 'ALL' : q[0]}
                  <span className="flp-quad-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flp-nearby-list">
            {nearbyError && <div className="flp-nearby-empty">{nearbyError}</div>}
            {!nearbyLoading && !nearbyError && filteredPlaces.length === 0 && (
              <div className="flp-nearby-empty">
                No named places found in this direction within 5 km.
              </div>
            )}
            {filteredPlaces.map((place) => {
              const isSelected = selectedPlace?.id === place.id;
              return (
                <div
                  key={place.id}
                  className={`flp-nearby-item ${isSelected ? 'is-selected' : ''}`}
                >
                  <div className="flp-nearby-item-main">
                    <div className="flp-nearby-item-title">{place.name}</div>
                    <div className="flp-nearby-item-meta">
                      <span className={`flp-dir-badge is-${place.quadrant.toLowerCase()}`}>
                        {place.quadrant} {Math.round(place.bearingDeg)}°
                      </span>
                      <span>{formatDistance(place.distanceM)}</span>
                      <span className="flp-nearby-cat">{place.category}</span>
                    </div>
                    <div className="flp-nearby-coords">
                      {place.lat.toFixed(5)}, {place.lon.toFixed(5)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="flp-navigate-place-btn"
                    onClick={() => onNavigateToPlace(place)}
                    aria-label={`Navigate to ${place.name}`}
                  >
                    <Navigation size={13} aria-hidden="true" />
                    <span>{isSelected ? 'Active' : 'Go'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* RIGHT CONTROL RAIL */}
      <div className="flp-hud-right-rail">
        <button
          type="button"
          className="flp-hud-icon-btn"
          onClick={onZoomIn}
          aria-label="Zoom in"
        >
          <Plus size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="flp-hud-icon-btn"
          onClick={onZoomOut}
          aria-label="Zoom out"
        >
          <Minus size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`flp-hud-icon-btn ${followTarget === 'free' ? 'is-highlight' : 'is-active'}`}
          onClick={onRecenter}
          aria-label="Recenter map"
        >
          <Crosshair size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="flp-hud-pill-btn"
          onClick={onCycleViewMode}
          aria-label={`Change camera mode, currently ${VIEW_MODE_LABELS[viewMode]}`}
        >
          <Compass size={16} aria-hidden="true" />
          <span>{VIEW_MODE_LABELS[viewMode]}</span>
        </button>
        <button
          type="button"
          className={`flp-hud-pill-btn ${nearbyPanelOpen ? 'is-orange-active' : ''}`}
          onClick={onToggleNearbyPanel}
          aria-expanded={nearbyPanelOpen}
        >
          <MapPin size={15} aria-hidden="true" />
          <span>Nearby 5 km</span>
        </button>
      </div>

      {/* BOTTOM TELEMETRY DOCK (one-tap collapsible for full-screen map) */}
      <footer className="flp-hud-bottom-dock">
        <div className="flp-scale-row">
          <div className="flp-scale-bar-pill" aria-label={`Map scale ${scaleStep.label}`}>
            <span className="flp-scale-line" style={{ width: `${scaleStep.pixels}px` }} />
            <span className="flp-scale-label">{scaleStep.label}</span>
          </div>
          <button
            type="button"
            className="flp-details-toggle-btn"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
            aria-label={detailsOpen ? 'Hide tracker details' : 'Show tracker details'}
          >
            <span>
              {detailsOpen
                ? 'Hide Details'
                : distanceFromBaseM != null
                  ? `${formatDistance(distanceFromBaseM)} from base • Details`
                  : 'Details'}
            </span>
            {detailsOpen ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronUp size={15} aria-hidden="true" />}
          </button>
          <span className="flp-zoom-chip">Z {zoom.toFixed(1)}</span>
        </div>

        {/* Preserved Session Summary Banner after Stop Tracking */}
        {detailsOpen && !isTracking && sessionSummary && (
          <div className="flp-session-summary" role="status">
            <div className="flp-session-summary-text">
              <strong>Session Saved</strong>
              <span>
                {formatDuration(sessionSummary.durationSec)} •{' '}
                {formatDistance(sessionSummary.totalDistanceM)} travelled • Max{' '}
                {formatDistance(sessionSummary.maxDistanceFromBaseM)} from base
              </span>
            </div>
            <button
              type="button"
              className="flp-mini-icon-btn"
              onClick={onDismissSummary}
              aria-label="Dismiss session summary"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {detailsOpen && (
        <div className="flp-telemetry-panel">
          <div className="flp-telemetry-primary">
            <div className="flp-metric-hero">
              <span className="flp-metric-label">Distance from Base</span>
              <strong className="flp-metric-value">
                {distanceFromBaseM != null ? formatDistance(distanceFromBaseM) : '—'}
              </strong>
              <span className="flp-metric-sub">
                {bearingFromBaseDeg != null
                  ? `${Math.round(bearingFromBaseDeg)}° (${formatCardinalDirection(bearingFromBaseDeg)}) from base`
                  : hasBaseCoords
                    ? 'Start tracking for live offset'
                    : 'Set base location first'}
              </span>
            </div>

            <div className="flp-metric-grid">
              <div className="flp-metric-cell">
                <span className="flp-metric-label">Travelled</span>
                <strong className="flp-metric-cell-val">
                  {formatDistance(totalTravelledM)}
                </strong>
              </div>
              <div className="flp-metric-cell">
                <span className="flp-metric-label">Duration</span>
                <strong className="flp-metric-cell-val">
                  {formatDuration(elapsedSec)}
                </strong>
              </div>
              <div className="flp-metric-cell">
                <span className="flp-metric-label">GPS Acc</span>
                <strong className="flp-metric-cell-val">
                  {ownerFix?.accuracyM != null
                    ? `±${Math.round(ownerFix.accuracyM)} m`
                    : isTracking
                      ? 'Waiting'
                      : 'Idle'}
                </strong>
              </div>
            </div>
          </div>

          {/* Separate headings & honest step-sensor status */}
          <div className="flp-secondary-strip">
            <span className="flp-chip-metric" title="Current GPS movement direction">
              <Navigation size={12} aria-hidden="true" />
              <span>
                Travel:{' '}
                {movementHeadingDeg != null
                  ? `${Math.round(movementHeadingDeg)}° ${formatCardinalDirection(movementHeadingDeg)}`
                  : '—'}
              </span>
            </span>
            <span className="flp-chip-metric" title="Phone magnetometer compass heading">
              <Compass size={12} aria-hidden="true" />
              <span>
                Compass:{' '}
                {compassHeadingDeg != null
                  ? `${Math.round(compassHeadingDeg)}° ${formatCardinalDirection(compassHeadingDeg)}`
                  : '—'}
              </span>
            </span>
            <span
              className="flp-chip-metric"
              title="Hardware step sensor plugin not configured; GPS distance is never converted to steps"
            >
              <Footprints size={12} aria-hidden="true" />
              <span>Steps: Sensor N/A</span>
            </span>
          </div>

          {/* Bottom N / S / E / W Quick Navigation Grid */}
          <div className="flp-bottom-compass-grid" aria-label="Navigate to nearest place by direction">
            {CARDINAL_ORDER.map((dir) => {
              const place = nearestByQuadrant[dir];
              const isSelected = place && selectedPlace?.id === place.id;
              return (
                <button
                  key={dir}
                  type="button"
                  className={`flp-bottom-dir-btn ${isSelected ? 'is-selected' : ''}`}
                  disabled={!place}
                  onClick={() => place && onNavigateToPlace(place)}
                >
                  <span className="flp-bottom-dir-label">{dir}</span>
                  <span className="flp-bottom-dir-name">
                    {place
                      ? `${place.name} • ${formatMeters(place.distanceM)}`
                      : nearbyLoading
                        ? 'Scanning…'
                        : '—'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Controls Toolbar */}
          <div className="flp-sim-toolbar">
            {!isTracking ? (
              <button
                type="button"
                className="flp-primary-track-btn"
                onClick={onStartTracking}
              >
                <Play size={15} aria-hidden="true" />
                <span>Start Tracking</span>
              </button>
            ) : (
              <button
                type="button"
                className="flp-primary-track-btn is-stop"
                onClick={onStopTracking}
              >
                <Square size={14} aria-hidden="true" />
                <span>Stop Tracking</span>
              </button>
            )}

            <button
              type="button"
              className={`flp-sim-btn ${ownerGpsMode === 'simulated' ? 'is-warn' : ''}`}
              onClick={onToggleSimMode}
              aria-pressed={ownerGpsMode === 'simulated'}
            >
              <span>
                {ownerGpsMode === 'simulated' ? 'Dev Sim: ON' : 'Dev Test Mode'}
              </span>
            </button>
          </div>
        </div>
        )}
      </footer>
    </div>
  );
};
