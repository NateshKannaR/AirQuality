import { createHash } from 'node:crypto';

type CacheEntry = {
  text: string;
  expiresAt: number;
};

const MAX_CACHE_ENTRIES = 100;
const CACHE_TTL_MS = 5 * 60 * 1000;
const guidanceCache = new Map<string, CacheEntry>();

/**
 * Generates a short deterministic SHA-256 key for an AI context payload.
 * @param context Serialized prompt context string
 * @returns 16-character hexadecimal digest prefix
 */
export function hashGuidanceContext(context: string): string {
  return createHash('sha256').update(context).digest('hex').slice(0, 16);
}

/**
 * Retrieves cached AI guidance if present and unexpired, promoting the entry for LRU order.
 * @param key Cache digest key produced by hashGuidanceContext
 * @param now Reference timestamp in milliseconds
 * @returns Cached guidance text or null on miss/expiration
 */
export function getCachedGuidance(key: string, now = Date.now()): string | null {
  const entry = guidanceCache.get(key);
  if (!entry) return null;
  if (now >= entry.expiresAt) {
    guidanceCache.delete(key);
    return null;
  }
  // Refresh Map insertion order to maintain true LRU eviction behavior.
  guidanceCache.delete(key);
  guidanceCache.set(key, entry);
  return entry.text;
}

/**
 * Stores valid AI guidance under a bounded LRU cache with a 5-minute TTL.
 * @param key Cache digest key produced by hashGuidanceContext
 * @param text Valid non-empty guidance string
 * @param now Reference timestamp in milliseconds
 */
export function setCachedGuidance(key: string, text: string, now = Date.now()): void {
  if (!text) return;
  if (guidanceCache.has(key)) {
    guidanceCache.delete(key);
  } else if (guidanceCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = guidanceCache.keys().next().value;
    if (oldestKey !== undefined) guidanceCache.delete(oldestKey);
  }
  guidanceCache.set(key, { text, expiresAt: now + CACHE_TTL_MS });
}

/** Clears all entries from the server-side AI guidance cache (used in deterministic tests). */
export function clearGuidanceCache(): void {
  guidanceCache.clear();
}
