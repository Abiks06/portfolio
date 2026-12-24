"use client";

import { useEffect, useRef } from "react";
import { onThemeChange } from "./theme";
import { drawRosette, fitCanvas } from "@/lib/lathe";

type Props = {
  seed: number;
  /** Rosette centre and radius, as fractions of the plate's width, height and height. */
  at?: [x: number, y: number, r: number];
};

/** The lathe-work rosette on a coloured ground. Drawn once, and again when it's resized or the theme changes. */
export function Plate({ seed, at = [0.76, 0.5, 0.72] }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [x, y, r] = at;

  useEffect(() => {
    const canvas = ref.current!;
    const draw = () => {
      const sheet = fitCanvas(canvas);
      if (!sheet) return;
      const { ctx, w, h } = sheet;
      const lace = getComputedStyle(canvas).getPropertyValue("--lace").trim();
      // On a narrow plate the text fills the width, so the rosette drops to the bottom corner, clear of it.
      const narrow = w < 820;
      drawRosette(ctx, {
        cx: w * (narrow ? 0.88 : x),
        cy: h * (narrow ? 0.87 : y),
        radius: narrow ? w * 0.36 : h * r,
        seed,
        color: lace,
        width: 1.1,
      });
    };
    // Only draw plates near the screen.
    let near = false;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || near) return;
        near = true;
        draw();
      },
      { rootMargin: "600px" },
    );
    watch.observe(canvas);
    const resize = new ResizeObserver(() => near && draw());
    resize.observe(canvas);
    const off = onThemeChange(() => near && draw());
    return () => {
      watch.disconnect();
      resize.disconnect();
      off();
    };
  }, [seed, x, y, r]);

  return <canvas ref={ref} aria-hidden="true" className="plate" />;
}
