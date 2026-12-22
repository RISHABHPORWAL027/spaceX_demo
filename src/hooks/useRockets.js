import { useEffect, useMemo, useState } from 'react';
import { fetchRockets } from '../api/rocketService';
import { buildResourceCacheKey, getCache, setCache } from '../utils/cache';

const ROCKETS_CACHE_KEY = buildResourceCacheKey('rockets');

/**
 * Fetches SpaceX rockets with cache-then-network strategy and provides a lookup map.
 */
export function useRockets() {
  const [rockets, setRockets] = useState(() => getCache(ROCKETS_CACHE_KEY) || []);
  const [loading, setLoading] = useState(() => !getCache(ROCKETS_CACHE_KEY));
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRockets() {
      try {
        const freshRockets = await fetchRockets(controller.signal);
        setRockets(freshRockets);
        setCache(ROCKETS_CACHE_KEY, freshRockets);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load rockets');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRockets();

    return () => controller.abort();
  }, []);

  const rocketMap = useMemo(() => {
    const map = new Map();
    rockets.forEach((rocket) => {
      map.set(rocket.id, rocket.name);
    });
    return map;
  }, [rockets]);

  return {
    rockets,
    rocketMap,
    loadingRockets: loading,
    rocketsError: error,
  };
}

