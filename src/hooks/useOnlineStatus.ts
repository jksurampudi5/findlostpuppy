import { useCallback, useEffect, useState } from 'react';
import {
  networkMonitor,
  type ConnectivityState,
  type NetworkSnapshot,
} from '../services/networkMonitor';

export type { ConnectivityState, NetworkSnapshot };

/** Subscribes to verified network and backend reachability state across Web and Capacitor Android. */
export function useNetworkStatus() {
  const [snapshot, setSnapshot] = useState<NetworkSnapshot>(() =>
    networkMonitor.getSnapshot()
  );

  useEffect(() => {
    return networkMonitor.subscribe(setSnapshot);
  }, []);

  const checkNow = useCallback(() => {
    return networkMonitor.verifyConnectivity('manual');
  }, []);

  const isOnline = snapshot.state === 'online' || snapshot.state === 'back_online';

  return {
    ...snapshot,
    isOnline,
    checkNow,
  };
}

/** Backward-compatible boolean hook returning verified connectivity (not navigator.onLine alone). */
export function useOnlineStatus(): boolean {
  const { isOnline } = useNetworkStatus();
  return isOnline;
}
