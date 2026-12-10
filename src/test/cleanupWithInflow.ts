import type { EmotionCache } from '@emotion/cache';
import { cleanup } from '@testing-library/react';

interface TrackedDisposableCache {
  cache: EmotionCache;
  preExistingTags: Set<HTMLStyleElement>;
}

const trackedCaches = new WeakSet<EmotionCache>();
const disposableCaches: TrackedDisposableCache[] = [];

/**
 * Registers an Emotion cache instance created by a test-scoped provider mount,
 * snapshotting any tags already present in `cache.sheet.tags` (such as hydrated
 * SSR tags) the first time this cache is seen so `cleanupWithInflow` only removes
 * tags inserted by this cache.
 */
export function registerDisposableEmotionCache(cache: EmotionCache): void {
  if (trackedCaches.has(cache)) {
    return;
  }
  trackedCaches.add(cache);
  disposableCaches.push({
    cache,
    preExistingTags: new Set(cache.sheet.tags),
  });
}

/**
 * Unmounts rendered React trees via Testing Library `cleanup()` and removes only
 * `<style>` tags newly inserted by registered disposable per-render caches.
 * Hydrated tags present at cache creation, caller-owned shared caches, Emotion's
 * singleton `css` cache, and unrelated `<style>` elements are preserved.
 */
export function cleanupWithInflow(): void {
  cleanup();

  for (const { cache, preExistingTags } of disposableCaches) {
    const remainingTags: HTMLStyleElement[] = [];
    for (const tag of cache.sheet.tags) {
      if (preExistingTags.has(tag)) {
        remainingTags.push(tag);
      } else {
        tag.remove();
      }
    }
    cache.sheet.tags = remainingTags;
  }
  disposableCaches.length = 0;
}
