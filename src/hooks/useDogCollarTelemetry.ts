import { useCallback, useEffect, useRef, useState } from 'react';
import type { DogTelemetry, GpxTrack } from '../types/navigation';
import { positionAtMeters } from '../utils/gpxParser';
import {
  classifySignalFreshness,
  validateGpsCoordinate,
  validateGpsTimestamp,
} from '../utils/gpsValidator';

export interface UseDogCollarTelemetryOptions {
  dogId: string;
  dogName: string;
  breed?: string;
  photoUrl?: string;
  collarId?: string;
  track: GpxTrack;
  initialArcM?: number;
  simSpeedKmh?: number;
  isPlaying?: boolean;
  /** Phase 2/3 flag to simulate collar GPS drop / stale fix UI */
  simulateSignalLoss?: boolean;
}

export interface DogCollarTelemetryState {
  telemetry: DogTelemetry;
  arcMeters: number;
  resetSimulation: () => void;
  stepForward: (deltaMeters: number) => void;
}

/**
 * Provides dog collar GPS telemetry & freshness tracking.
 *
 * Phase 2/3: Drives deterministic sample/GPX collar movement along `track` with
 * full coordinate/timestamp validation so the UI behaves identically to a live
 * Phase 4 Realtime provider (Firestore `onSnapshot` / Supabase Realtime).
 */
export function useDogCollarTelemetry({
  dogId,
  dogName,
  breed,
  photoUrl,
  collarId,
  track,
  initialArcM = 0,
  simSpeedKmh = 12,
  isPlaying = true,
  simulateSignalLoss = false,
}: UseDogCollarTelemetryOptions): DogCollarTelemetryState {
  const [arcMeters, setArcMeters] = useState<number>(initialArcM);
  const [lastValidPos, setLastValidPos] = useState<{
    lat: number;
    lon: number;
    bearingDeg: number;
    timestampMs: number;
  }>(() => {
    const pos = positionAtMeters(track, initialArcM);
    return { ...pos, timestampMs: Date.now() };
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const lastTickRef = useRef<number | null>(null);
  const arcRef = useRef<number>(initialArcM);

  useEffect(() => {
    arcRef.current = arcMeters;
  }, [arcMeters]);

  // Reset when track changes
  useEffect(() => {
    const clamped = Math.max(0, Math.min(initialArcM, track.totalM));
    arcRef.current = clamped;
    const pos = positionAtMeters(track, clamped);
    lastTickRef.current = null;
    queueMicrotask(() => {
      setArcMeters(clamped);
      setLastValidPos({ ...pos, timestampMs: Date.now() });
    });
  }, [track, initialArcM]);

  // Network online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // 1-second freshness & simulation ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      if (simulateSignalLoss || !isPlaying || track.totalM <= 0) {
        lastTickRef.current = currentNow;
        return;
      }

      const prevTick = lastTickRef.current ?? currentNow;
      const dtSec = Math.max(0, Math.min(5, (currentNow - prevTick) / 1000));
      lastTickRef.current = currentNow;

      const speedMps = (Math.max(0, simSpeedKmh) * 1000) / 3600;
      const nextArc = (arcRef.current + speedMps * dtSec) % track.totalM;
      const pos = positionAtMeters(track, nextArc);

      const coordCheck = validateGpsCoordinate(pos.lat, pos.lon);
      const timeCheck = validateGpsTimestamp(currentNow, currentNow);
      if (coordCheck.valid && timeCheck.valid) {
        setArcMeters(nextArc);
        setLastValidPos({
          lat: pos.lat,
          lon: pos.lon,
          bearingDeg: pos.bearingDeg,
          timestampMs: currentNow,
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, simSpeedKmh, simulateSignalLoss, track]);

  const resetSimulation = useCallback(() => {
    const clamped = Math.max(0, Math.min(initialArcM, track.totalM));
    setArcMeters(clamped);
    const pos = positionAtMeters(track, clamped);
    setLastValidPos({ ...pos, timestampMs: Date.now() });
    lastTickRef.current = Date.now();
  }, [initialArcM, track]);

  const stepForward = useCallback(
    (deltaMeters: number) => {
      if (track.totalM <= 0) return;
      const nextArc = (((arcRef.current + deltaMeters) % track.totalM) + track.totalM) % track.totalM;
      setArcMeters(nextArc);
      const pos = positionAtMeters(track, nextArc);
      setLastValidPos({ ...pos, timestampMs: Date.now() });
    },
    [track]
  );

  const gpsValid = !simulateSignalLoss;
  const freshness = classifySignalFreshness(
    lastValidPos.timestampMs,
    gpsValid,
    !isOnline,
    nowMs
  );

  const telemetry: DogTelemetry = {
    dogId,
    dogName,
    breed,
    photoUrl,
    collarId,
    lat: lastValidPos.lat,
    lon: lastValidPos.lon,
    speedKmh: isPlaying && gpsValid ? simSpeedKmh : 0,
    bearingDeg: lastValidPos.bearingDeg,
    accuracyM: gpsValid ? 8 : undefined,
    batteryPct: 84,
    gpsValid,
    timestampMs: lastValidPos.timestampMs,
    freshness,
    connectionStatus: !isOnline ? 'disconnected' : 'simulated',
    sourceLabel: 'Sample GPS Collar (No hardware linked)',
  };

  return {
    telemetry,
    arcMeters,
    resetSimulation,
    stepForward,
  };
}
