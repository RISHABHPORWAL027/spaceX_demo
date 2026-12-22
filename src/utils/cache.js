import { ALL_ROCKETS_VALUE, CACHE_PREFIX, CACHE_TTL_MS } from './constants';

/**
 * Builds a deterministic cache key for paginated launch queries.
 */
export function buildLaunchCacheKey({ rocketId = ALL_ROCKETS_VALUE, page = 1, limit = 3 }) {
  const normalizedRocket = rocketId || ALL_ROCKETS_VALUE;
  return `${CACHE_PREFIX}:launches:rocket=${normalizedRocket}:page=${page}:limit=${limit}`;
}

/**
 * Builds a cache key for non-paginated resources (e.g. rockets, stats).
 */
export function buildResourceCacheKey(resourceName) {
  return `${CACHE_PREFIX}:${resourceName}`;
}

/**
 * Safely reads a cached entry from localStorage.
 * Returns null if missing, expired, or corrupted.
 */
export function getCache(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.timestamp !== 'number' ||
      !('data' in parsed)
    ) {
      window.localStorage.removeItem(key);
      return null;
    }

    const isExpired = Date.now() - parsed.timestamp > CACHE_TTL_MS;
    if (isExpired) {
      window.localStorage.removeItem(key);
      return null;
    }

    return parsed.data;
  } catch {
    // Corrupted JSON or storage access error
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage removal errors
    }
    return null;
  }
}

/**
 * Safely writes a value to localStorage with a timestamp.
 */
export function setCache(key, data) {
  try {
    const payload = JSON.stringify({
      timestamp: Date.now(),
      data,
    });
    window.localStorage.setItem(key, payload);
  } catch {
    // Ignore quota exceeded or private browsing errors
  }
}

/**
 * Removes a specific cache entry.
 */
export function removeCache(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clears all SpaceX Explorer cache entries from localStorage.
 */
export function clearAppCache() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(`${CACHE_PREFIX}:`)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
}

