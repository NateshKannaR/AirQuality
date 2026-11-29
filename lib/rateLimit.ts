type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const store = new Map<string, RateLimitRecord>();

const MAX_BUCKETS = 10_000;
const CLEANUP_INTERVAL_MS = 60_000;
let nextCleanup = 0;

/** Fixed windows are local to one server instance. Expired buckets are reclaimed on demand. */
export function checkRateLimit(
  identifier: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetInSec: number } {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [key, record] of store) {
      if (record.resetAt <= now) store.delete(key);
    }
    nextCleanup = now + CLEANUP_INTERVAL_MS;
  }

  const existing = store.get(identifier);
  if (!existing && store.size >= MAX_BUCKETS) {
    return { allowed: false, remaining: 0, resetInSec: Math.ceil((nextCleanup - now) / 1000) };
  }

  if (!existing || now >= existing.resetAt) {
    store.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: limit - 1,
      resetInSec: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInSec: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: limit - existing.count,
    resetInSec: Math.ceil((existing.resetAt - now) / 1000),
  };
}
