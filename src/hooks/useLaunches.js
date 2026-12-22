import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLaunches, fetchLaunchStats } from '../api/launchService';
import {
  buildLaunchCacheKey,
  buildResourceCacheKey,
  getCache,
  setCache,
} from '../utils/cache';
import {
  ALL_ROCKETS_VALUE,
  MAX_LOAD_MORE_PAGES,
  PAGE_SIZE,
} from '../utils/constants';

const STATS_CACHE_KEY = buildResourceCacheKey('stats');

/**
 * Deduplicates launches by `id` while preserving order.
 */
function mergeUniqueLaunches(existing, incoming) {
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  incoming.forEach((item) => {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  });
  return merged;
}

/**
 * Manages paginated SpaceX launches, rocket filtering, cache-then-network,
 * Load More (pages 1–10), and infinite scrolling (page 11+).
 */
export function useLaunches() {
  const [selectedRocket, setSelectedRocket] = useState(ALL_ROCKETS_VALUE);
  const [launches, setLaunches] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [cacheStatus, setCacheStatus] = useState('idle'); // 'idle' | 'cache' | 'network' | 'offline-cache'
  const [apiConnected, setApiConnected] = useState(true);

  const [stats, setStats] = useState(
    () =>
      getCache(STATS_CACHE_KEY) || {
        totalLaunches: 0,
        successfulLaunches: 0,
        upcomingLaunches: 0,
      }
  );

  const activeRequestRef = useRef(null);
  const isFetchingMoreRef = useRef(false);

  // Fetch aggregate stats with cache-then-network
  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const freshStats = await fetchLaunchStats(controller.signal);
        setStats(freshStats);
        setCache(STATS_CACHE_KEY, freshStats);
      } catch (err) {
        if (err.name === 'AbortError') return;
        // Keep cached stats if network fails
      }
    }

    loadStats();
    return () => controller.abort();
  }, []);

  // Load page 1 whenever selectedRocket changes (cache-then-network)
  const loadInitialPage = useCallback(async (rocketId) => {
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;
    isFetchingMoreRef.current = false;

    const cacheKey = buildLaunchCacheKey({
      rocketId,
      page: 1,
      limit: PAGE_SIZE,
    });
    const cachedPage = getCache(cacheKey);

    if (cachedPage && Array.isArray(cachedPage.docs)) {
      setLaunches(cachedPage.docs);
      setHasMore(Boolean(cachedPage.hasNextPage));
      setCurrentPage(1);
      setInitialLoading(false);
      setError(null);
      setCacheStatus('cache');
    } else {
      setLaunches([]);
      setInitialLoading(true);
      setError(null);
      setCacheStatus('idle');
    }

    try {
      const freshData = await fetchLaunches({
        page: 1,
        limit: PAGE_SIZE,
        rocketId,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      setLaunches(freshData.docs);
      setHasMore(freshData.hasNextPage);
      setCurrentPage(1);
      setError(null);
      setCacheStatus('network');
      setApiConnected(true);
      setCache(cacheKey, freshData);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiConnected(false);
      if (cachedPage && Array.isArray(cachedPage.docs)) {
        setCacheStatus('offline-cache');
      } else {
        setError(err.message || 'Unable to fetch SpaceX launches.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setInitialLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadInitialPage(selectedRocket);
    return () => {
      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }
    };
  }, [selectedRocket, loadInitialPage]);

  // Load next page (used by both Load More button and Infinite Scroll)
  const loadMore = useCallback(async () => {
    if (isFetchingMoreRef.current || loadingMore || initialLoading || !hasMore) {
      return;
    }

    isFetchingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);

    const nextPage = currentPage + 1;
    const cacheKey = buildLaunchCacheKey({
      rocketId: selectedRocket,
      page: nextPage,
      limit: PAGE_SIZE,
    });
    const cachedPage = getCache(cacheKey);

    if (cachedPage && Array.isArray(cachedPage.docs)) {
      setLaunches((prev) => mergeUniqueLaunches(prev, cachedPage.docs));
      setHasMore(Boolean(cachedPage.hasNextPage));
      setCurrentPage(nextPage);
      setCacheStatus('cache');
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;

    try {
      const freshData = await fetchLaunches({
        page: nextPage,
        limit: PAGE_SIZE,
        rocketId: selectedRocket,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      setLaunches((prev) => mergeUniqueLaunches(prev, freshData.docs));
      setHasMore(freshData.hasNextPage);
      setCurrentPage(nextPage);
      setCacheStatus('network');
      setApiConnected(true);
      setCache(cacheKey, freshData);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiConnected(false);
      if (!cachedPage) {
        setError(err.message || 'Failed to load additional launches.');
      } else {
        setCacheStatus('offline-cache');
      }
    } finally {
      isFetchingMoreRef.current = false;
      if (!controller.signal.aborted) {
        setLoadingMore(false);
      }
    }
  }, [currentPage, hasMore, initialLoading, loadingMore, selectedRocket]);

  const handleRocketChange = useCallback((newRocketId) => {
    setSelectedRocket(newRocketId);
    setCurrentPage(1);
    setHasMore(true);
  }, []);

  const retry = useCallback(() => {
    if (launches.length === 0) {
      loadInitialPage(selectedRocket);
    } else {
      loadMore();
    }
  }, [launches.length, loadInitialPage, loadMore, selectedRocket]);

  // Pages 1–10 use Load More button; Page 11 onwards uses Infinite Scroll
  const infiniteScrollEnabled = currentPage >= MAX_LOAD_MORE_PAGES;

  return {
    launches,
    stats,
    selectedRocket,
    currentPage,
    hasMore,
    initialLoading,
    loadingMore,
    error,
    cacheStatus,
    apiConnected,
    infiniteScrollEnabled,
    onRocketChange: handleRocketChange,
    loadMore,
    retry,
  };
}

