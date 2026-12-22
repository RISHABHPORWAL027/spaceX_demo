import { useEffect, useRef } from 'react';

/**
 * Triggers `onIntersect` when the returned sentinel ref enters the viewport.
 */
export function useInfiniteScroll({ enabled, hasMore, isLoading, onLoadMore }) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (!enabled || !hasMore || isLoading) return undefined;

    const node = sentinelRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          onLoadMore();
        }
      },
      {
        root: null,
        rootMargin: '160px 0px',
        threshold: 0.1,
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [enabled, hasMore, isLoading, onLoadMore]);

  return sentinelRef;
}

