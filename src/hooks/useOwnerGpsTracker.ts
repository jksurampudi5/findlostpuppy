import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { App } from '@capacitor/app';
import type { GpsFix, GpsSourceMode } from '../types/navigation';
import {
  checkAppLocationPermission,
  isDeviceLocationEnabled,
  openAppPermissionSettings,
  openDeviceLocationSettings,
  promptEnableDeviceLocation,
  requestAppLocationPermission,
  type AppLocationPermissionStatus,
} from '../services/nativeSettingsService';
import {
  OWNER_FIX_TIMEOUT_MS,
  isPlausibleMovement,
  validateGpsCoordinate,
} from '../utils/gpsValidator';
import { initialBearingDeg } from '../utils/geoNavigation';

export const MIN_RELIABLE_COURSE_SPEED_KMH = 1.8; // ~0.5 m/s
export const MAX_TRAIL_ACCURACY_M = 80;

export interface UseOwnerGpsTrackerOptions {
  mode: GpsSourceMode;
  active?: boolean;
  simulatedStart: { lat: number; lon: number; bearingDeg: number };
  dogTarget?: { lat: number; lon: number } | null;
}

export interface OwnerGpsState {
  fix: GpsFix | null;
  lastKnownFix: GpsFix | null;
  movementHeadingDeg: number | null;
  compassHeadingDeg: number | null;
  permissionStatus: AppLocationPermissionStatus;
  deviceLocationEnabled: boolean;
  isWatching: boolean;
  isStale: boolean;
  errorMessage: string | null;
  requestAndStartLiveGps: () => Promise<boolean>;
  stopLiveGps: () => Promise<void>;
  openLocationSettings: () => Promise<void>;
  openAppSettings: () => Promise<void>;
}

/**
 * Tracks the owner's live phone GPS via Capacitor Geolocation (or Web Geolocation)
 * while foregrounded, and cleanly pauses when backgrounded, stopped, or in simulated mode.
 */
export function useOwnerGpsTracker({
  mode,
  active = true,
  simulatedStart,
  dogTarget,
}: UseOwnerGpsTrackerOptions): OwnerGpsState {
  const [fix, setFix] = useState<GpsFix | null>(null);
  const [lastKnownFix, setLastKnownFix] = useState<GpsFix | null>(null);
  const [movementHeadingDeg, setMovementHeadingDeg] = useState<number | null>(null);
  const [compassHeadingDeg, setCompassHeadingDeg] = useState<number | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<AppLocationPermissionStatus>('prompt');
  const [deviceLocationEnabled, setDeviceLocationEnabled] = useState<boolean>(true);
  const [isWatching, setIsWatching] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const watchIdRef = useRef<string | number | null>(null);
  const lastLiveFixRef = useRef<GpsFix | null>(null);
  const isForegroundRef = useRef<boolean>(true);
  const modeRef = useRef<GpsSourceMode>(mode);
  const activeRef = useRef<boolean>(active);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const stopWatch = useCallback(async () => {
    const id = watchIdRef.current;
    watchIdRef.current = null;
    setIsWatching(false);
    if (id === null) return;

    try {
      if (Capacitor.isNativePlatform() && typeof id === 'string') {
        await Geolocation.clearWatch({ id });
      } else if (typeof navigator !== 'undefined' && navigator.geolocation && typeof id === 'number') {
        navigator.geolocation.clearWatch(id);
      }
    } catch {
      // Ignore cleanup failures
    }
  }, []);

  const acceptIncomingCoords = useCallback(
    (
      lat: number,
      lon: number,
      accuracy: number | null | undefined,
      heading: number | null | undefined,
      speedMps: number | null | undefined,
      timestampMs: number | undefined,
      source: 'gps' | 'network'
    ) => {
      const check = validateGpsCoordinate(lat, lon);
      if (!check.valid) return;

      const nextTimestamp = timestampMs && Number.isFinite(timestampMs) ? timestampMs : Date.now();
      const prev = lastLiveFixRef.current;

      // Filter implausible GPS jumps while still allowing the first valid fix
      if (
        prev &&
        !isPlausibleMovement(
          { lat: prev.lat, lon: prev.lon, timestampMs: prev.timestampMs },
          { lat, lon, timestampMs: nextTimestamp },
          180
        )
      ) {
        return;
      }

      const speedKmh =
        typeof speedMps === 'number' && Number.isFinite(speedMps) && speedMps >= 0
          ? speedMps * 3.6
          : 0;

      const hasReliableHeading =
        typeof heading === 'number' &&
        Number.isFinite(heading) &&
        heading >= 0 &&
        speedKmh >= MIN_RELIABLE_COURSE_SPEED_KMH;

      let bearingDeg = hasReliableHeading ? heading : prev?.bearingDeg ?? 0;

      if (
        !hasReliableHeading &&
        prev &&
        (Math.abs(lat - prev.lat) > 0.00004 || Math.abs(lon - prev.lon) > 0.00004) &&
        (typeof accuracy !== 'number' || accuracy <= MAX_TRAIL_ACCURACY_M)
      ) {
        bearingDeg = initialBearingDeg(prev.lat, prev.lon, lat, lon);
      }

      const nextFix: GpsFix = {
        lat,
        lon,
        speedKmh,
        bearingDeg,
        accuracyM: typeof accuracy === 'number' && Number.isFinite(accuracy) ? accuracy : undefined,
        timestampMs: nextTimestamp,
        source,
      };

      lastLiveFixRef.current = nextFix;
      setFix(nextFix);
      setLastKnownFix(nextFix);
      setMovementHeadingDeg(hasReliableHeading ? heading : speedKmh >= MIN_RELIABLE_COURSE_SPEED_KMH ? bearingDeg : null);
      setIsStale(false);
      setErrorMessage(null);
    },
    []
  );

  const startLiveWatch = useCallback(async (): Promise<boolean> => {
    await stopWatch();
    if (modeRef.current !== 'live' || !activeRef.current || !isForegroundRef.current) return false;

    if (Capacitor.isNativePlatform()) {
      const gpsOn = await isDeviceLocationEnabled();
      setDeviceLocationEnabled(gpsOn);
      if (!gpsOn) {
        setErrorMessage('Device GPS is off. Enable Location to track your position.');
        return false;
      }
    }

    const perm = await checkAppLocationPermission();
    setPermissionStatus(perm);
    if (perm === 'denied') {
      setErrorMessage('Location permission denied. Grant access in Settings.');
      return false;
    }

    const highAccuracy = perm !== 'approximate';

    if (Capacitor.isNativePlatform()) {
      try {
        const id = await Geolocation.watchPosition(
          {
            enableHighAccuracy: highAccuracy,
            timeout: 10_000,
            maximumAge: 3_000,
          },
          (position, err) => {
            if (err) {
              setErrorMessage(err.message || 'Waiting for GPS signal...');
              return;
            }
            if (position) {
              acceptIncomingCoords(
                position.coords.latitude,
                position.coords.longitude,
                position.coords.accuracy,
                position.coords.heading,
                position.coords.speed,
                position.timestamp,
                highAccuracy ? 'gps' : 'network'
              );
            }
          }
        );
        watchIdRef.current = id;
        setIsWatching(true);
        return true;
      } catch (err: any) {
        setErrorMessage(err?.message || 'Could not start native GPS watch');
        return false;
      }
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMessage('Geolocation is not supported in this browser.');
      return false;
    }

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        acceptIncomingCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy,
          pos.coords.heading,
          pos.coords.speed,
          pos.timestamp,
          'gps'
        );
      },
      (err) => {
        if (err.code === 1) {
          setPermissionStatus('denied');
          setErrorMessage('Browser location permission denied.');
        } else {
          setErrorMessage(err.message || 'Waiting for browser GPS signal...');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 3_000,
      }
    );
    watchIdRef.current = id;
    setIsWatching(true);
    return true;
  }, [acceptIncomingCoords, stopWatch]);

  const requestAndStartLiveGps = useCallback(async (): Promise<boolean> => {
    setErrorMessage(null);
    if (Capacitor.isNativePlatform()) {
      const gpsOn = await isDeviceLocationEnabled();
      setDeviceLocationEnabled(gpsOn);
      if (!gpsOn) {
        const res = await promptEnableDeviceLocation();
        setDeviceLocationEnabled(res.enabled);
        if (!res.enabled) {
          setErrorMessage('Turn on device Location Services for live tracking.');
          return false;
        }
      }
      const req = await requestAppLocationPermission();
      setPermissionStatus(req);
      if (req === 'denied') {
        setErrorMessage('Location permission denied. Open Settings to allow access.');
        return false;
      }
    }
    return startLiveWatch();
  }, [startLiveWatch]);

  const dogLat = dogTarget?.lat;
  const dogLon = dogTarget?.lon;

  // Manage live vs simulated mode and explicit active flag
  useEffect(() => {
    if (mode === 'simulated') {
      queueMicrotask(() => {
        void stopWatch();
        setErrorMessage(null);
        const bearing =
          dogLat != null && dogLon != null
            ? initialBearingDeg(
                simulatedStart.lat,
                simulatedStart.lon,
                dogLat,
                dogLon
              )
            : simulatedStart.bearingDeg;
        const simFix: GpsFix = {
          lat: simulatedStart.lat,
          lon: simulatedStart.lon,
          speedKmh: 4.5,
          bearingDeg: bearing,
          accuracyM: 6,
          timestampMs: Date.now(),
          source: 'simulated',
        };
        setFix(simFix);
        setLastKnownFix(simFix);
        setMovementHeadingDeg(bearing);
        setIsStale(false);
      });
      return;
    }

    if (!active) {
      void stopWatch();
      return;
    }

    void startLiveWatch();
    return () => {
      void stopWatch();
    };
  }, [
    mode,
    active,
    simulatedStart.lat,
    simulatedStart.lon,
    simulatedStart.bearingDeg,
    dogLat,
    dogLon,
    startLiveWatch,
    stopWatch,
  ]);

  // Phone compass heading (kept strictly separate from GPS course & bearing from base)
  useEffect(() => {
    if (typeof window === 'undefined' || !active) {
      setCompassHeadingDeg(null);
      return;
    }
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        setCompassHeadingDeg((webkitHeading + 360) % 360);
      } else if (event.absolute && typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
        setCompassHeadingDeg((360 - event.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [active]);

  // Pause GPS watch when Android app is backgrounded to save battery
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let mounted = true;
    let handle: { remove: () => Promise<void> } | null = null;

    App.addListener('appStateChange', (state) => {
      if (!mounted) return;
      isForegroundRef.current = state.isActive;
      if (!state.isActive) {
        void stopWatch();
      } else if (modeRef.current === 'live' && activeRef.current) {
        void startLiveWatch();
      }
    })
      .then((h) => {
        if (mounted) handle = h;
        else void h.remove();
      })
      .catch(() => {});

    return () => {
      mounted = false;
      if (handle) void handle.remove();
    };
  }, [startLiveWatch, stopWatch]);

  // Check staleness periodically (OpenMotoDash FIX_TIMEOUT pattern)
  useEffect(() => {
    if (mode !== 'live' || !active) return;
    const timer = window.setInterval(() => {
      const current = lastLiveFixRef.current;
      if (current && Date.now() - current.timestampMs > OWNER_FIX_TIMEOUT_MS) {
        setIsStale(true);
      }
    }, 2_000);
    return () => window.clearInterval(timer);
  }, [mode, active]);

  return {
    fix,
    lastKnownFix,
    movementHeadingDeg,
    compassHeadingDeg,
    permissionStatus,
    deviceLocationEnabled,
    isWatching,
    isStale,
    errorMessage,
    requestAndStartLiveGps,
    stopLiveGps: stopWatch,
    openLocationSettings: async () => {
      await openDeviceLocationSettings();
    },
    openAppSettings: async () => {
      await openAppPermissionSettings();
    },
  };
}
