import { Image as ExpoImage, type ImageProps } from 'expo-image';
import React from 'react';

const prefetched = new Set<string>();

/** Warm browser/native image caches once per unique URL. */
export function prefetchImages(urls: (string | null | undefined)[]) {
  const fresh = urls.filter((url): url is string => typeof url === 'string' && url.length > 0 && !prefetched.has(url));
  if (!fresh.length) return;
  fresh.forEach((url) => prefetched.add(url));
  void ExpoImage.prefetch(fresh, 'memory-disk').catch(() => {
    fresh.forEach((url) => prefetched.delete(url));
  });
}

/** Shared image component tuned for fast web and mobile caching. */
export function StoreImage({
  cachePolicy = 'memory-disk',
  transition = 90,
  loading,
  priority,
  ...props
}: ImageProps) {
  return (
    <ExpoImage
      cachePolicy={cachePolicy}
      transition={transition}
      priority={priority}
      loading={loading ?? (priority === 'high' ? 'eager' : undefined)}
      {...props}
    />
  );
}
