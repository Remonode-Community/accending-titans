'use client';

import Image from 'next/image';
import { useEffect, useState, type ReactNode } from 'react';

interface AdvertisementImageCarouselProps {
  urls: string[];
  alt: string;
  sizes: string;
  fallback: ReactNode;
}

export function AdvertisementImageCarousel({
  urls,
  alt,
  sizes,
  fallback,
}: AdvertisementImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const availableUrls = Array.from(new Set(urls.filter((url) => url.trim() && !failedUrls.includes(url))));
  const currentIndex = availableUrls.length ? activeIndex % availableUrls.length : 0;
  const previousImageIndex = previousIndex === null || !availableUrls.length
    ? null
    : previousIndex % availableUrls.length;
  const nextImageIndex = availableUrls.length > 1 ? (currentIndex + 1) % availableUrls.length : null;
  const visibleIndices = Array.from(new Set([
    ...(previousImageIndex === null ? [] : [previousImageIndex]),
    currentIndex,
    ...(nextImageIndex === null ? [] : [nextImageIndex]),
  ]));

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (availableUrls.length < 2 || isHovered || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setPreviousIndex(activeIndex);
      setActiveIndex((activeIndex + 1) % availableUrls.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeIndex, availableUrls.length, isHovered, prefersReducedMotion]);

  if (!availableUrls.length) return <>{fallback}</>;

  return (
    <div
      className="absolute inset-0"
      aria-hidden="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {visibleIndices.map((imageIndex) => {
        const url = availableUrls[imageIndex];
        return (
          <Image
            key={`${imageIndex}-${url}`}
            src={url}
            alt={imageIndex === currentIndex ? alt : ''}
            fill
            sizes={sizes}
            unoptimized
            onError={() => setFailedUrls((current) => current.includes(url) ? current : [...current, url])}
            className={`object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
              imageIndex === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        );
      })}
    </div>
  );
}
