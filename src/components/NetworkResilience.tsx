import { useEffect, useRef } from 'react';
import { CheckCircle2, CloudOff, RefreshCw, WifiOff } from 'lucide-react';
import { storageService } from '../services/storageService';
import { useNetworkStatus } from '../hooks/useOnlineStatus';

/**
 * Full-screen centered connectivity overlay that preserves the underlying
 * page/form DOM so user input is never lost during temporary disconnects.
 */
export function NetworkResilience() {
  const { state, isChecking, checkNow } = useNetworkStatus();
  const recoveryTriggeredForState = useRef(false);

  useEffect(() => {
    if (state === 'back_online' && !recoveryTriggeredForState.current) {
      recoveryTriggeredForState.current = true;
      void storageService.pullFromFirebase().catch(() => undefined);
      return;
    }

    if (state === 'offline' || state === 'server_unavailable') {
      recoveryTriggeredForState.current = false;
    }
  }, [state]);

  if (state === 'online') return null;

  const content = (() => {
    if (state === 'offline') {
      return {
        tone: 'is-offline',
        role: 'alert' as const,
        icon: <WifiOff size={34} strokeWidth={1.9} />,
        title: 'You are currently offline.',
        message: 'Please turn on Wi-Fi or mobile data to continue.',
        showRetry: true,
        retryLabel: 'Retry',
      };
    }

    if (state === 'reconnecting') {
      return {
        tone: 'is-reconnecting',
        role: 'status' as const,
        icon: <RefreshCw size={32} strokeWidth={2} className="spin" />,
        title: 'Reconnecting…',
        message: 'Checking your connection to FindLostPuppy.',
        showRetry: false,
        retryLabel: 'Retry',
      };
    }

    if (state === 'server_unavailable') {
      return {
        tone: 'is-warning',
        role: 'alert' as const,
        icon: <CloudOff size={34} strokeWidth={1.9} />,
        title: 'Server temporarily unavailable',
        message: 'We could not reach our server right now. Please try again.',
        showRetry: true,
        retryLabel: 'Try Again',
      };
    }

    return {
      tone: 'is-online',
      role: 'status' as const,
      icon: <CheckCircle2 size={36} strokeWidth={1.9} />,
      title: "You're back online!",
      message: 'Your internet connection has been restored.',
      showRetry: false,
      retryLabel: 'Retry',
    };
  })();

  return (
    <div
      className={`network-overlay ${content.tone}`}
      role={content.role}
      aria-live="polite"
      aria-modal="true"
    >
      <div className="network-overlay-card">
        <div className="network-overlay-icon" aria-hidden="true">
          {content.icon}
        </div>
        <h2 className="network-overlay-title">{content.title}</h2>
        <p className="network-overlay-message">{content.message}</p>
        {content.showRetry && (
          <button
            type="button"
            className="network-overlay-retry"
            onClick={() => void checkNow()}
            disabled={isChecking}
          >
            <RefreshCw size={16} className={isChecking ? 'spin' : ''} />
            <span>{isChecking ? 'Checking…' : content.retryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
