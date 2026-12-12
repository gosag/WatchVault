import { useEffect, useRef } from 'react';

/**
 * Custom hook for infinite scroll functionality
 * @param {Function} loadMore - Function to call when more items should be loaded
 * @param {boolean} hasMore - Whether there are more items to load
 * @param {boolean} isLoading - Whether data is currently being loaded
 * @param {Object} options - Configuration options
 */
export const useInfiniteScroll = (loadMore, hasMore, isLoading, options = {}) => {
  const {
    root = null,
    threshold = 0.1,
    rootMargin = '100px',
  } = options;

  const sentinelRef = useRef(null);
  const loadMoreRef = useRef(loadMore);
  const stateRef = useRef({ hasMore, isLoading });
  const requestPendingRef = useRef(false);

  useEffect(() => {
    loadMoreRef.current = loadMore;
    stateRef.current = { hasMore, isLoading };

    if (!isLoading) {
      requestPendingRef.current = false;
    }
  }, [loadMore, hasMore, isLoading]);

  useEffect(() => {
    const currentSentinel = sentinelRef.current;
    if (!currentSentinel) return undefined;

    const tryLoadMore = () => {
      const { hasMore: hasMoreRef, isLoading: isLoadingRef } = stateRef.current;
      if (!hasMoreRef || isLoadingRef || requestPendingRef.current) return;

      requestPendingRef.current = true;
      try {
        loadMoreRef.current();
      } catch (error) {
        requestPendingRef.current = false;
        throw error;
      }
    };

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) tryLoadMore();
      }, { root, threshold, rootMargin });

      observer.observe(currentSentinel);
      return () => observer.disconnect();
    }

    const scrollTarget = root ?? window;
    const checkPosition = () => {
      const viewportBottom = root
        ? root.getBoundingClientRect().bottom
        : window.innerHeight;
      const margin = Number.parseFloat(rootMargin) || 0;
      if (currentSentinel.getBoundingClientRect().top <= viewportBottom + margin) {
        tryLoadMore();
      }
    };

    scrollTarget.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition);
    checkPosition();

    return () => {
      scrollTarget.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
    };
  }, [root, threshold, rootMargin]);

  return sentinelRef;
};

