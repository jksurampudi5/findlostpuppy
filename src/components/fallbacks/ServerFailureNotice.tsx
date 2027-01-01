import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, CloudOff, RefreshCw, X } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { firebaseSyncService } from '../../services/firebaseSyncService';
import { useAuth } from '../../context/AuthContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

const RECOVERY_TOAST_MS = 2800;

/**
 * Shows a calm, dismissible cloud-sync failure notice while online and authenticated,
 * and briefly confirms successful recovery once data is back in sync.
 */
export function ServerFailureNotice() {
  const [visible, setVisible] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem('findlostpuppy_dismissed_sync_notice') === 'true';
    }
    return false;
  });
  const recoveryTimerRef = useRef<number | undefined>(undefined);
  const hadFailureRef = useRef(false);
  const { isAuthenticated, isFirstTimeUser } = useAuth();
  const isOnline = useOnlineStatus();
  const location = useLocation();

  useEffect(() => {
    const clearTimer = () => {
      if (recoveryTimerRef.current !== undefined) {
        window.clearTimeout(recoveryTimerRef.current);
        recoveryTimerRef.current = undefined;
      }
    };

    const showRecovery = () => {
      clearTimer();
      setVisible(false);
      setDismissed(false);
      setRecovered(true);
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('findlostpuppy_dismissed_sync_notice');
      }
      recoveryTimerRef.current = window.setTimeout(() => {
        setRecovered(false);
        recoveryTimerRef.current = undefined;
      }, RECOVERY_TOAST_MS);
    };

    const failed = () => {
      clearTimer();
      hadFailureRef.current = true;
      setRecovered(false);
      setVisible(true);
    };

    const synced = () => {
      if (hadFailureRef.current) {
        hadFailureRef.current = false;
        showRecovery();
      } else {
        setVisible(false);
        setDismissed(false);
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('findlostpuppy_dismissed_sync_notice');
        }
      }
    };

    window.addEventListener('findlostpuppy_cloud_sync_failed', failed);
    window.addEventListener('findlostpuppy_data_synced', synced);
    return () => {
      clearTimer();
      window.removeEventListener('findlostpuppy_cloud_sync_failed', failed);
      window.removeEventListener('findlostpuppy_data_synced', synced);
    };
  }, []);

  /** Retries the Firebase pull and shows brief confirmation on success. */
  const retry = async () => {
    setRetrying(true);
    setDismissed(false);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('findlostpuppy_dismissed_sync_notice');
    }
    try {
      firebaseSyncService.clearSyncError();
      const success = await storageService.pullFromFirebase(true);
      if (success) {
        hadFailureRef.current = false;
        setVisible(false);
        setRecovered(true);
        if (recoveryTimerRef.current !== undefined) {
          window.clearTimeout(recoveryTimerRef.current);
        }
        recoveryTimerRef.current = window.setTimeout(() => {
          setRecovered(false);
          recoveryTimerRef.current = undefined;
        }, RECOVERY_TOAST_MS);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    } finally {
      setRetrying(false);
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    setRecovered(false);
    setDismissed(true);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('findlostpuppy_dismissed_sync_notice', 'true');
    }
  };

  // Must NEVER appear on login, consent, privacy, or for unauthenticated/first-time users
  const isExcludedPage = ['/login', '/consent', '/privacy', '/privacy-policy'].includes(location.pathname);

  if (!isOnline || !isAuthenticated || isFirstTimeUser || isExcludedPage) return null;

  if (recovered) {
    return (
      <aside className="server-failure-notice is-recovered" role="status" aria-live="polite">
        <CheckCircle2 size={18} className="server-failure-icon" aria-hidden="true" />
        <span>Everything is back in sync.</span>
      </aside>
    );
  }

  if (!visible || dismissed) return null;

  return (
    <aside className="server-failure-notice" role="alert" aria-live="polite">
      <CloudOff size={18} className="server-failure-icon" aria-hidden="true" />
      <span>We could not load the latest data. Please check your connection and try again.</span>
      <button type="button" onClick={() => void retry()} disabled={retrying}>
        <RefreshCw size={15} className={retrying ? 'spin' : ''} /> {retrying ? 'Retrying…' : 'Retry'}
      </button>
      <button type="button" className="server-failure-close" onClick={handleDismiss} aria-label="Dismiss">
        <X size={16} />
      </button>
    </aside>
  );
}
