import type { RateLimitStatus } from '../Interfaces/Book';

export interface RateLimiterOptions {
  minIntervalMs: number;
  maxRequestsPerMinute: number;
}

export interface RateLimiter {
  consume: () => { allowed: boolean; retryAfterMs: number };
  applyServerBackoff: (retryAfterMs: number) => void;
  getStatus: () => RateLimitStatus;
  reset: () => void;
}

const WINDOW_MS = 60_000;

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const minIntervalMs = Math.max(0, options.minIntervalMs);
  const maxRequestsPerMinute = Math.max(1, options.maxRequestsPerMinute);

  let timestamps: number[] = [];
  let backoffUntil = 0;

  const pruneWindow = (now: number): void => {
    const cutoff = now - WINDOW_MS;
    timestamps = timestamps.filter((ts) => ts > cutoff);
  };

  const calculateRetryAfter = (now: number): number => {
    pruneWindow(now);

    let waitMs = 0;

    if (backoffUntil > now) {
      waitMs = Math.max(waitMs, backoffUntil - now);
    }

    if (timestamps.length > 0 && minIntervalMs > 0) {
      const lastRequest = timestamps[timestamps.length - 1];
      const elapsed = now - lastRequest;
      if (elapsed < minIntervalMs) {
        waitMs = Math.max(waitMs, minIntervalMs - elapsed);
      }
    }

    if (timestamps.length >= maxRequestsPerMinute) {
      const oldestInWindow = timestamps[0];
      const windowResetWait = oldestInWindow + WINDOW_MS - now;
      if (windowResetWait > 0) {
        waitMs = Math.max(waitMs, windowResetWait);
      }
    }

    return waitMs;
  };

  return {
    consume() {
      const now = Date.now();
      const retryAfterMs = calculateRetryAfter(now);

      if (retryAfterMs > 0) {
        return { allowed: false, retryAfterMs };
      }

      timestamps.push(now);
      return { allowed: true, retryAfterMs: 0 };
    },

    applyServerBackoff(retryAfterMs: number) {
      const safeDelay = Math.max(minIntervalMs, retryAfterMs);
      backoffUntil = Math.max(backoffUntil, Date.now() + safeDelay);
    },

    getStatus(): RateLimitStatus {
      const now = Date.now();
      const retryAfterMs = calculateRetryAfter(now);
      const remainingInWindow = Math.max(0, maxRequestsPerMinute - timestamps.length);

      return {
        remainingInWindow,
        maxPerMinute: maxRequestsPerMinute,
        retryAfterMs,
        isLimited: retryAfterMs > 0,
      };
    },

    reset() {
      timestamps = [];
      backoffUntil = 0;
    },
  };
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export interface TtlCache<T> {
  get: (key: string) => T | undefined;
  set: (key: string, value: T) => void;
  clear: () => void;
}

export function createTtlCache<T>(ttlMs: number, maxEntries = 50): TtlCache<T> {
  const store = new Map<string, CacheEntry<T>>();

  return {
    get(key: string): T | undefined {
      const entry = store.get(key);
      if (!entry) return undefined;

      if (Date.now() > entry.expiresAt) {
        store.delete(key);
        return undefined;
      }

      return entry.value;
    },

    set(key: string, value: T): void {
      if (store.size >= maxEntries && !store.has(key)) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) {
          store.delete(oldestKey);
        }
      }

      store.set(key, {
        value,
        expiresAt: Date.now() + Math.max(0, ttlMs),
      });
    },

    clear(): void {
      store.clear();
    },
  };
}
