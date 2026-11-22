'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * How much to shrink a fixed-width sheet so it fits its container. Returns 1 when there is room.
 * The A4 quote is a fixed 794px wide; on a phone it is scaled down to fit instead of scrolling sideways.
 */
export function useFitScale(designWidth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(1, entry.contentRect.width / designWidth));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [designWidth]);

  return { ref, scale };
}
