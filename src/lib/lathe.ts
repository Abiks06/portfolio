/**
 * Guilloché drawing for canvases: the fine interlaced line work on banknotes, made here the way a
 * geometric lathe makes it, from sums of sines. Everything is driven by a seed, so each project
 * always gets the same pattern and no two share one.
 */
export function randomFrom(seed: number) {
  let s = seed || 1;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917);
    s ^= s >>> 16;
    return (s >>> 0) / 4294967296;
  };
}

export type RosetteOptions = { cx: number; cy: number; radius: number; seed: number; color: string; width?: number };

/** Concentric bands of interlaced strands. */
export function drawRosette(ctx: CanvasRenderingContext2D, { cx, cy, radius, seed, color, width = 1 }: RosetteOptions) {
  const rand = randomFrom(seed);
  const bands = 3 + Math.floor(rand() * 2);
  const inner = 0.14 + rand() * 0.08;
  const step = (0.97 - inner) / bands;
  const base = 5 + Math.floor(rand() * 5);
  const lobes = 3 + Math.floor(rand() * 5);
  const dent = 0.18 + rand() * 0.22;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  for (let b = 0; b < bands; b++) {
    const mid = inner + step * (b + 0.5);
    const amp = step * (0.5 + rand() * 0.14);
    const n = base + b * (5 + Math.floor(rand() * 4));
    const strands = 5 + Math.floor(rand() * 3);
    const samples = Math.ceil(n * 26);
    for (let k = 0; k < strands; k++) {
      const phase = (k / strands) * Math.PI * 2;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const a = (i / samples) * Math.PI * 2;
        const env = 1 - dent + dent * Math.cos(a * lobes + b * 1.7);
        const r = radius * (mid + amp * env * Math.sin(a * n + phase));
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }
  for (const r of [inner * 0.86, 0.985]) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Sizes a canvas to its box at the screen's density and hands back a context in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, maxDensity = 2) {
  const { clientWidth: w, clientHeight: h } = canvas;
  const d = Math.min(window.devicePixelRatio || 1, maxDensity);
  const pw = Math.round(w * d);
  const ph = Math.round(h * d);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx || !w || !h) return null;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
