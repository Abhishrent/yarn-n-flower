import { useMemo } from 'react';

/**
 * Resolves the current scroll position into a segment of the morph chain.
 * 
 * Given N targets in the chain, there are N-1 transition segments.
 * Each segment gets an equal portion of the 0-1 scroll range.
 * 
 * @param {Array} chain - Full ordered list of morph targets
 * @param {number} scrollProgress - Normalized scroll position (0-1)
 * @returns {{ from, to, localProgress }}
 */
export function useScrollScene(chain: any[], scrollProgress: number) {
  return useMemo(() => {
    if (!chain || chain.length === 0) {
      return { from: null, to: null, localProgress: 0 };
    }

    if (chain.length === 1 || scrollProgress <= 0) {
      return { from: chain[0], to: chain[0], localProgress: 0 };
    }

    const segments = chain.length - 1;
    const scaledProgress = scrollProgress * segments;
    const segIndex = Math.min(Math.floor(scaledProgress), segments - 1);
    const localProgress = Math.min(1, Math.max(0, scaledProgress - segIndex));

    return {
      from: chain[segIndex],
      to: chain[segIndex + 1],
      localProgress,
    };
  }, [chain, scrollProgress]);
}
