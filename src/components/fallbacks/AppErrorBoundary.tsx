import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { FallbackShell } from './FallbackShell';
import { telemetryService } from '../../services/telemetryService';

interface Props { children: ReactNode }
interface State { hasError: boolean }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  /** Switches the boundary into its recovery state after a descendant render error. */
  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  /** Best-effort records a crash timestamp persistently in localStorage and logs via telemetryService. */
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    try {
      const stamp = new Date().toISOString();
      localStorage.setItem('findlostpuppy_last_crash', stamp);
      sessionStorage.setItem('findlostpuppy_last_crash', stamp);
    } catch {}
    telemetryService.recordError('react.error_boundary', error);
    if (import.meta.env.DEV) {
      console.error('[FindLostPuppy] Component error:', error, errorInfo);
    }
  }

  /** Clears the error state and reloads the current page. */
  private retry = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  /** Navigates to the homepage under the configured application base URL. */
  private goHome = () => {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    window.location.assign(`${base}/homepage`);
  };

  /** Returns children normally, or the recovery shell with retry and home actions after an error. */
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <FallbackShell
        fullScreen
        icon={<AlertTriangle size={36} strokeWidth={1.9} />}
        title="Something went wrong"
        message="Your saved information remains safe on this device. You can try again or return home."
      >
        <button type="button" className="fallback-button fallback-button--primary" onClick={this.retry}>
          <RefreshCw size={16} /> Retry
        </button>
        <button type="button" className="fallback-button" onClick={this.goHome}>
          <Home size={16} /> Go to Home
        </button>
      </FallbackShell>
    );
  }
}
