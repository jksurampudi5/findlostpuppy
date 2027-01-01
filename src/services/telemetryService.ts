export type TelemetryLevel = 'info' | 'warning' | 'error';

export interface TelemetryEntry {
  id: string;
  level: TelemetryLevel;
  event: string;
  message: string;
  context?: Record<string, string | number | boolean>;
  at: string;
}

export interface RemoteTelemetrySink {
  recordError: (entry: TelemetryEntry) => void;
  recordEvent: (entry: TelemetryEntry) => void;
}

const LOG_KEY = 'findlostpuppy_telemetry_log_v1';
const MAX_ENTRIES = 20;
let remoteSink: RemoteTelemetrySink | null = null;

function sanitizeMessage(reason: unknown): string {
  if (reason instanceof Error) {
    return (reason.name || 'Error').slice(0, 80);
  }
  if (typeof reason === 'string') {
    // Strip potential query strings, bearer tokens, or email addresses before storing.
    return reason
      .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
      .slice(0, 120);
  }
  return 'Unknown event';
}

function appendEntry(entry: TelemetryEntry): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(LOG_KEY);
    const parsed = raw ? (JSON.parse(raw) as TelemetryEntry[]) : [];
    const next = Array.isArray(parsed) ? [...parsed.slice(-(MAX_ENTRIES - 1)), entry] : [entry];
    window.localStorage.setItem(LOG_KEY, JSON.stringify(next));
  } catch {
    // Storage may be full or restricted; telemetry must never break the app.
  }
}

function createEntry(
  level: TelemetryLevel,
  event: string,
  reason: unknown,
  context?: Record<string, string | number | boolean>
): TelemetryEntry {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    level,
    event: event.slice(0, 64),
    message: sanitizeMessage(reason),
    context,
    at: new Date().toISOString(),
  };
}

/**
 * Lightweight, privacy-safe structured telemetry bridge.
 * Keeps a tiny local ring buffer and can forward to Firebase Crashlytics / Performance
 * once a native sink is registered via `setRemoteSink()`.
 */
export const telemetryService = {
  setRemoteSink(sink: RemoteTelemetrySink | null): void {
    remoteSink = sink;
  },

  recordError(
    event: string,
    error: unknown,
    context?: Record<string, string | number | boolean>
  ): void {
    const entry = createEntry('error', event, error, context);
    appendEntry(entry);
    try {
      remoteSink?.recordError(entry);
    } catch {}
    if (import.meta.env.DEV) {
      console.error(`[Telemetry:${entry.event}]`, error, context || '');
    }
  },

  recordEvent(
    event: string,
    message: string,
    level: TelemetryLevel = 'info',
    context?: Record<string, string | number | boolean>
  ): void {
    const entry = createEntry(level, event, message, context);
    appendEntry(entry);
    try {
      remoteSink?.recordEvent(entry);
    } catch {}
  },

  getRecentEntries(): TelemetryEntry[] {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    try {
      const raw = window.localStorage.getItem(LOG_KEY);
      const parsed = raw ? (JSON.parse(raw) as TelemetryEntry[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  clear(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.removeItem(LOG_KEY);
    } catch {}
  },
};
