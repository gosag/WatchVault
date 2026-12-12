import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for lazy loading images using Intersection Observer
 * @param {string} src - Image source URL
 * @param {Object} options - Intersection Observer options
 */
export const useLazyImage = (src, options = {}) => {
  const {
    root = null,
    rootMargin = '50px',
    threshold = 0,
  } = options;
  const [visibleSrc, setVisibleSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const currentImg = imgRef.current;
    if (!currentImg || !src) {
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisibleSrc(src);
          observer.unobserve(entry.target);
        }
      },
      { root, rootMargin, threshold }
    );

    observer.observe(currentImg);
    return () => {
      observer.disconnect();
    };
  }, [src, root, rootMargin, threshold]);

  const handleLoad = () => {
    if (src) setLoadedSrc(src);
  };
  const handleError = () => {
    if (src) {
      setFailedSrc(src);
      setLoadedSrc(src);
    }
  };

  return {
    imgRef,
    imageSrc: visibleSrc === src || typeof IntersectionObserver === 'undefined'
      ? src
      : null,
    isLoaded: Boolean(src) && loadedSrc === src,
    hasError: Boolean(src) && failedSrc === src,
    handleLoad,
    handleError,
  };
};

