"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** Survives SearchToolbar remounts from filter/sort navigation. */
let stickyHeld = false;

function isPastAnchor(anchor: HTMLElement) {
  return anchor.getBoundingClientRect().bottom <= 0;
}

export function useStickyCompactBar(
  anchorRef: RefObject<HTMLElement | null>,
) {
  const [stuck, setStuck] = useState(stickyHeld);
  const stuckRef = useRef(stuck);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    function setStuckState(next: boolean) {
      stickyHeld = next;
      if (stuckRef.current === next) return;
      stuckRef.current = next;
      setStuck(next);
    }

    setStuckState(isPastAnchor(anchor));

    const observer = new IntersectionObserver(([entry]) => {
      setStuckState(
        !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
      );
    });
    observer.observe(anchor);

    return () => {
      stickyHeld = isPastAnchor(anchor) && stuckRef.current;
      observer.disconnect();
    };
  }, [anchorRef]);

  return stuck;
}
