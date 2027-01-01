import { App } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { Network, type ConnectionStatus } from '@capacitor/network';

export type ConnectivityState =
  | 'online'
  | 'offline'
  | 'reconnecting'
  | 'back_online'
  | 'server_unavailable';

export interface NetworkSnapshot {
  state: ConnectivityState;
  isDeviceConnected: boolean;
  connectionType: ConnectionStatus['connectionType'];
  isChecking: boolean;
  lastCheckedAt: number | null;
}

type NetworkListener = (snapshot: NetworkSnapshot) => void;

const PROBE_URL = 'https://www.gstatic.com/generate_204';
const PROBE_TIMEOUT_MS = 4500;
const BACK_ONLINE_DISPLAY_MS = 2800;
const MIN_RESUME_PROBE_GAP_MS = 1500;

/**
 * Probes real HTTPS reachability against the remote Firestore backend host
 * instead of window.location.origin (which serves local APK assets on Android).
 * A captive portal or dead Wi-Fi link fails TLS/DNS or times out and returns false.
 */
async function probeRemoteReachability(): Promise<boolean> {
  if (typeof fetch !== 'function') return true;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const response = await fetch(`${PROBE_URL}?t=${Date.now()}`, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    return response.ok || response.type === 'opaque';
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

class NetworkMonitorService {
  private listeners = new Set<NetworkListener>();
  private handles: PluginListenerHandle[] = [];
  private active = false;
  private probePromise: Promise<boolean> | null = null;
  private backOnlineTimer: ReturnType<typeof setTimeout> | null = null;
  private lastConnectionType: ConnectionStatus['connectionType'] = 'unknown';

  private snapshot: NetworkSnapshot = {
    state: 'online',
    isDeviceConnected: typeof navigator !== 'undefined' ? navigator.onLine : true,
    connectionType: 'unknown',
    isChecking: false,
    lastCheckedAt: null,
  };

  getSnapshot(): NetworkSnapshot {
    return this.snapshot;
  }

  private emit(patch: Partial<NetworkSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  private clearBackOnlineTimer(): void {
    if (this.backOnlineTimer !== null) {
      clearTimeout(this.backOnlineTimer);
      this.backOnlineTimer = null;
    }
  }

  private scheduleOnlineSettle(): void {
    this.clearBackOnlineTimer();
    this.backOnlineTimer = setTimeout(() => {
      this.backOnlineTimer = null;
      if (this.snapshot.state === 'back_online') {
        this.emit({ state: 'online' });
      }
    }, BACK_ONLINE_DISPLAY_MS);
  }

  private async readDeviceStatus(): Promise<{ connected: boolean; connectionType: ConnectionStatus['connectionType'] }> {
    if (Capacitor.isNativePlatform()) {
      try {
        const status = await Network.getStatus();
        return { connected: status.connected, connectionType: status.connectionType };
      } catch {
        // Fall through to browser API if plugin call fails unexpectedly
      }
    }
    const connected = typeof navigator !== 'undefined' ? navigator.onLine : true;
    return { connected, connectionType: connected ? 'unknown' : 'none' };
  }

  /**
   * Verifies real connectivity safely:
   * - Never fires HTTP probes while the device reports no network.
   * - Deduplicates concurrent checks via an in-flight promise.
   * - Transitions through `reconnecting` and `back_online` only when recovering.
   */
  async verifyConnectivity(reason: 'init' | 'event' | 'resume' | 'manual' | 'handoff' = 'event'): Promise<boolean> {
    if (
      reason === 'resume' &&
      this.snapshot.lastCheckedAt !== null &&
      Date.now() - this.snapshot.lastCheckedAt < MIN_RESUME_PROBE_GAP_MS &&
      this.snapshot.state === 'online'
    ) {
      return true;
    }

    if (this.probePromise) return this.probePromise;

    this.probePromise = (async () => {
      const device = await this.readDeviceStatus();
      this.lastConnectionType = device.connectionType;

      if (!device.connected) {
        this.clearBackOnlineTimer();
        this.emit({
          state: 'offline',
          isDeviceConnected: false,
          connectionType: device.connectionType,
          isChecking: false,
          lastCheckedAt: Date.now(),
        });
        return false;
      }

      const wasDisconnected =
        this.snapshot.state === 'offline' || this.snapshot.state === 'server_unavailable';

      this.emit({
        state: wasDisconnected ? 'reconnecting' : this.snapshot.state,
        isDeviceConnected: true,
        connectionType: device.connectionType,
        isChecking: true,
      });

      const reachable = await probeRemoteReachability();

      if (!reachable) {
        // Re-check device radio state in case user disconnected during the probe
        const after = await this.readDeviceStatus();
        this.clearBackOnlineTimer();
        this.emit({
          state: after.connected ? 'server_unavailable' : 'offline',
          isDeviceConnected: after.connected,
          connectionType: after.connectionType,
          isChecking: false,
          lastCheckedAt: Date.now(),
        });
        return false;
      }

      if (wasDisconnected) {
        this.emit({
          state: 'back_online',
          isDeviceConnected: true,
          connectionType: device.connectionType,
          isChecking: false,
          lastCheckedAt: Date.now(),
        });
        this.scheduleOnlineSettle();
      } else {
        this.emit({
          state: this.snapshot.state === 'back_online' ? 'back_online' : 'online',
          isDeviceConnected: true,
          connectionType: device.connectionType,
          isChecking: false,
          lastCheckedAt: Date.now(),
        });
      }
      return true;
    })();

    try {
      return await this.probePromise;
    } finally {
      this.probePromise = null;
    }
  }

  private handleBrowserOnline = (): void => {
    void this.verifyConnectivity('event');
  };

  private handleBrowserOffline = (): void => {
    this.clearBackOnlineTimer();
    this.lastConnectionType = 'none';
    this.emit({
      state: 'offline',
      isDeviceConnected: false,
      connectionType: 'none',
      isChecking: false,
      lastCheckedAt: Date.now(),
    });
  };

  private handleVisibilityChange = (): void => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      void this.verifyConnectivity('resume');
    }
  };

  private async attachListeners(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleBrowserOnline);
      window.addEventListener('offline', this.handleBrowserOffline);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    if (Capacitor.isNativePlatform()) {
      try {
        const netHandle = await Network.addListener('networkStatusChange', (status) => {
          const typeChanged =
            this.lastConnectionType !== 'unknown' &&
            status.connectionType !== this.lastConnectionType;
          this.lastConnectionType = status.connectionType;

          if (!status.connected) {
            this.clearBackOnlineTimer();
            this.emit({
              state: 'offline',
              isDeviceConnected: false,
              connectionType: status.connectionType,
              isChecking: false,
              lastCheckedAt: Date.now(),
            });
            return;
          }

          void this.verifyConnectivity(typeChanged ? 'handoff' : 'event');
        });
        this.handles.push(netHandle);
      } catch {
        // Browser fallback listeners remain active
      }

      try {
        const appHandle = await App.addListener('appStateChange', (appState) => {
          if (appState.isActive) {
            void this.verifyConnectivity('resume');
          }
        });
        this.handles.push(appHandle);
      } catch {
        // visibilitychange fallback remains active
      }
    }
  }

  private detachListeners(): void {
    this.clearBackOnlineTimer();
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleBrowserOnline);
      window.removeEventListener('offline', this.handleBrowserOffline);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    while (this.handles.length > 0) {
      const handle = this.handles.pop();
      void handle?.remove().catch(() => undefined);
    }
  }

  subscribe(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    if (!this.active) {
      this.active = true;
      void this.attachListeners();
      void this.verifyConnectivity('init');
    }
    listener(this.snapshot);

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.active) {
        this.active = false;
        this.detachListeners();
      }
    };
  }
}

export const networkMonitor = new NetworkMonitorService();
