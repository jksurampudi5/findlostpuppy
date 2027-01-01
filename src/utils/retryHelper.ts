export interface RetryOptions {
  /** Maximum number of attempts including the first try (default: 3). */
  maxAttempts?: number;
  /** Initial backoff delay in milliseconds (default: 400). */
  baseDelayMs?: number;
  /** Maximum backoff delay in milliseconds (default: 4000). */
  maxDelayMs?: number;
  /** Optional AbortSignal to cancel pending retries cleanly. */
  signal?: AbortSignal;
  /** Optional override for deciding whether an error is retryable. */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

const PERMANENT_CODES = new Set([
  'permission-denied',
  'unauthenticated',
  'invalid-argument',
  'not-found',
  'already-exists',
  'failed-precondition',
  'out-of-range',
  'unimplemented',
]);

const TRANSIENT_CODES = new Set([
  'unavailable',
  'deadline-exceeded',
  'resource-exhausted',
  'aborted',
  'internal',
  'unknown',
]);

/**
 * Classifies errors into transient network/backend failures (safe to retry)
 * vs. permanent auth/validation errors (never blindly retry).
 */
export function isTransientNetworkError(error: unknown): boolean {
  if (!error) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;

  if (typeof error === 'object') {
    const err = error as { code?: string; status?: number; name?: string; message?: string };
    const code = String(err.code || '').replace(/^firestore\//, '').toLowerCase();
    if (PERMANENT_CODES.has(code)) return false;
    if (TRANSIENT_CODES.has(code)) return true;

    if (typeof err.status === 'number') {
      if (err.status >= 400 && err.status < 500 && err.status !== 429) return false;
      if (err.status === 429 || err.status >= 500) return true;
    }

    const name = String(err.name || '');
    if (name === 'TimeoutError') return true;
    if (name === 'AbortError') return false;
    if (name === 'TypeError' && /fetch|network/i.test(String(err.message || ''))) return true;
  }

  return false;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Retry aborted', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Retry aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Executes an **idempotent** async operation with exponential backoff + jitter.
 * Never retries permanent auth/validation errors or when offline.
 */
export async function withRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    baseDelayMs = 400,
    maxDelayMs = 4000,
    signal,
    shouldRetry = isTransientNetworkError,
  } = options;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (signal?.aborted) {
      throw new DOMException('Retry aborted', 'AbortError');
    }
    try {
      return await operation(attempt);
    } catch (err) {
      lastError = err;
      const canRetry = attempt < maxAttempts && shouldRetry(err, attempt);
      if (!canRetry) throw err;

      const exponential = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitter = Math.floor(Math.random() * Math.min(250, exponential * 0.25));
      await sleepWithAbort(exponential + jitter, signal);
    }
  }
  throw lastError;
}
