"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Scales a fixed-size design collage down to the width of its container (never up). */
export default function FitBox({
  width,
  height,
  children,
  className,
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(1, w / width));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className={className} style={{ width: "100%", height: height * scale, position: "relative" }}>
      <div style={{ position: "absolute", left: "50%", top: 0, width, height, transform: `translateX(-50%) scale(${scale})`, transformOrigin: "top center" }}>
        {children}
      </div>
    </div>
  );
}
