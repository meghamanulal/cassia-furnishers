/**
 * In-memory sliding-window rate limiter.
 * Suitable for single-instance dev. For multi-instance production,
 * replace with Redis/Upstash (Phase 6 optimization).
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitConfig {
  /** Window duration in milliseconds */
  interval: number;
  /** Max requests per window */
  limit: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

export function createRateLimiter(config: RateLimitConfig) {
  const { interval, limit } = config;

  return {
    check(key: string): RateLimitResult {
      const now = Date.now();
      const entry = store.get(key);

      if (!entry || now > entry.resetAt) {
        const resetAt = now + interval;
        store.set(key, { count: 1, resetAt });
        return { success: true, remaining: limit - 1, resetAt };
      }

      if (entry.count >= limit) {
        return { success: false, remaining: 0, resetAt: entry.resetAt };
      }

      entry.count += 1;
      return {
        success: true,
        remaining: limit - entry.count,
        resetAt: entry.resetAt,
      };
    },
  };
}

export const authRateLimiter = createRateLimiter({
  interval: 15 * 60 * 1000,
  limit: 10,
});

export const registerRateLimiter = createRateLimiter({
  interval: 60 * 60 * 1000,
  limit: 5,
});
