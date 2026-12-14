"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders children on a fixed-size design artboard (design pixels) and scales it
 * down to fit narrower viewports. On wider viewports the artboard stays at 1:1 and is centred.
 */
export default function Stage({
  width,
  height,
  children,
  className,
  id,
  offsetX = 0,
  overflowBelow = false,
  fitHeight = false,
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
  id?: string;
  offsetX?: number;
  /** let content (e.g. the hero watermark) spill below the artboard into the next frame, as in the design */
  overflowBelow?: boolean;
  /** also scale down so the artboard fits the viewport height (used for the hero) */
  fitHeight?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      // proportional, symmetric side margins (4% of the screen, 16–80px)
      const w = el.clientWidth;
      const pad = Math.min(80, Math.max(16, w * 0.04));
      let sc = Math.min(1, (w - 2 * pad) / 1520);
      if (fitHeight) sc = Math.min(sc, Math.max(0.5, window.innerHeight / height));
      setScale(sc);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [width, height, fitHeight]);

  const s = scale ?? 1;
  return (
    <div
      ref={ref}
      id={id}
      className={className}
      style={{
        width: "100%",
        height: height * s,
        position: "relative",
        overflow: "visible",
        visibility: scale === null ? "hidden" : "visible",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width,
          height,
          transform: `translateX(-50%) scale(${s})`,
          transformOrigin: "top center",
          marginLeft: offsetX * s,
        }}
      >
        {children}
      </div>
    </div>
  );
}
