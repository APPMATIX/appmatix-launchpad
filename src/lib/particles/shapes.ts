// Point-cloud generators for the particle field. Every shape returns `count`
// positions (xyz) and colours (rgb, 0–1) so any shape can morph into any other.

export type ShapeName = "logo" | "sphere" | "knot" | "wave" | "lattice" | "helix" | "galaxy";

export type ShapeData = { positions: Float32Array; colors: Float32Array };

// Brand colours, taken from styles.css: sky #0EA5E9, glow #38BDF8, teal #14B8A6.
const SKY: RGB = [0.055, 0.647, 0.914];
const GLOW: RGB = [0.22, 0.741, 0.973];
const TEAL: RGB = [0.078, 0.722, 0.651];
const ICE: RGB = [0.72, 0.9, 0.98];

type RGB = [number, number, number];

function mixColor(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Brand gradient: teal → sky → glow, with a few bright "ice" sparks. */
function brand(t: number, i: number): RGB {
  if (hash(i * 7.13) > 0.94) return ICE;
  const c = t < 0.5 ? mixColor(TEAL, SKY, t * 2) : mixColor(SKY, GLOW, (t - 0.5) * 2);
  return c;
}

/** Deterministic 0–1 pseudo-random value, so shapes are stable between renders. */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function make(count: number, fn: (i: number, out: Float32Array, col: Float32Array) => void) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) fn(i, positions, colors);
  return { positions, colors };
}

function put(arr: Float32Array, i: number, x: number, y: number, z: number) {
  arr[i * 3] = x;
  arr[i * 3 + 1] = y;
  arr[i * 3 + 2] = z;
}

function sphere(count: number): ShapeData {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return make(count, (i, p, c) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 2.05 + (hash(i) - 0.5) * 0.12;
    put(p, i, Math.cos(th) * r * R, y * R, Math.sin(th) * r * R);
    put(c, i, ...brand((y + 1) / 2, i));
  });
}

function knot(count: number): ShapeData {
  // (2,3) torus knot with a thick tube of points around the curve.
  return make(count, (i, p, c) => {
    const t = (i / count) * Math.PI * 2;
    const P = 2;
    const Q = 3;
    const r = 1.25 + 0.5 * Math.cos(Q * t);
    const cx = r * Math.cos(P * t);
    const cy = r * Math.sin(P * t);
    const cz = 0.5 * Math.sin(Q * t);
    const a = hash(i * 3.1) * Math.PI * 2;
    const rad = 0.28 * Math.sqrt(hash(i * 5.7));
    put(p, i, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, cz + Math.sin(a * 1.3) * rad);
    put(c, i, ...brand((Math.sin(Q * t) + 1) / 2, i));
  });
}

function wave(count: number): ShapeData {
  const cols = Math.ceil(Math.sqrt(count * 2.4));
  const rows = Math.ceil(count / cols);
  return make(count, (i, p, c) => {
    const gx = (i % cols) / (cols - 1);
    const gy = Math.floor(i / cols) / Math.max(rows - 1, 1);
    const x = (gx - 0.5) * 9;
    const z = (gy - 0.5) * 4.5;
    const y = Math.sin(x * 0.9) * 0.45 + Math.cos(z * 1.4 + x * 0.3) * 0.3 - 0.4;
    put(p, i, x, y, z);
    put(c, i, ...brand(gx, i));
  });
}

function lattice(count: number): ShapeData {
  // Points spread along the edges of a 3×3×3 cube lattice.
  const n = 3;
  const size = 3.2;
  return make(count, (i, p, c) => {
    const axis = i % 3;
    const a = Math.floor(hash(i * 1.7) * (n + 1));
    const b = Math.floor(hash(i * 2.9) * (n + 1));
    const t = hash(i * 4.3);
    const u = (a / n - 0.5) * size;
    const v = (b / n - 0.5) * size;
    const w = (t - 0.5) * size;
    const j = (hash(i * 9.1) - 0.5) * 0.06;
    if (axis === 0) put(p, i, w, u + j, v);
    else if (axis === 1) put(p, i, u + j, w, v);
    else put(p, i, u, v + j, w);
    put(c, i, ...brand(t, i));
  });
}

function helix(count: number): ShapeData {
  // Double helix with rungs — a nod to "process".
  return make(count, (i, p, c) => {
    const t = hash(i * 1.3);
    const y = (t - 0.5) * 5.2;
    const ang = t * Math.PI * 6;
    const kind = i % 5;
    const R = 1.1;
    if (kind < 2) {
      const off = kind === 0 ? 0 : Math.PI;
      const jit = (hash(i * 7.7) - 0.5) * 0.14;
      put(p, i, Math.cos(ang + off) * (R + jit), y, Math.sin(ang + off) * (R + jit));
    } else {
      const s = hash(i * 3.3) * 2 - 1;
      const step = Math.round(t * 34) / 34;
      const yy = (step - 0.5) * 5.2;
      const aa = step * Math.PI * 6;
      put(p, i, Math.cos(aa) * R * s, yy, Math.sin(aa) * R * s);
    }
    put(c, i, ...brand(t, i));
  });
}

function galaxy(count: number): ShapeData {
  const arms = 4;
  return make(count, (i, p, c) => {
    const r = Math.pow(hash(i * 1.9), 0.65) * 4.2;
    const arm = (i % arms) / arms;
    const spin = r * 0.9;
    const ang = arm * Math.PI * 2 + spin;
    const scatter = (1 - r / 4.6) * 0.15 + 0.12;
    const rx = (hash(i * 2.3) - 0.5) * scatter * r;
    const ry = (hash(i * 3.7) - 0.5) * scatter * 0.8;
    const rz = (hash(i * 5.1) - 0.5) * scatter * r;
    put(p, i, Math.cos(ang) * r + rx, ry, Math.sin(ang) * r + rz);
    put(c, i, ...brand(1 - r / 4.2, i));
  });
}

/** Samples the logo's coloured pixels (its background is white) into a flat point cloud. */
export async function logoShape(src: string, count: number): Promise<ShapeData> {
  // onload rather than img.decode(): decode() can stay pending in background tabs.
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Logo image failed to load"));
    img.src = src;
  });

  const W = 240;
  const H = Math.round((img.height / img.width) * W);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;

  const samples: number[] = [];
  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      const r = data[k];
      const g = data[k + 1];
      const b = data[k + 2];
      const a = data[k + 3];
      if (a < 128 || Math.min(r, g, b) > 232) continue;
      samples.push(x, y, r / 255, g / 255, b / 255);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }

  const n = samples.length / 5;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scale = 4.6 / Math.max(maxX - minX, maxY - minY);

  return make(count, (i, p, c) => {
    const s = Math.floor(hash(i * 1.37 + 0.5) * n) * 5;
    const jx = hash(i * 2.11) - 0.5;
    const jy = hash(i * 3.17) - 0.5;
    put(
      p,
      i,
      (samples[s] + jx - cx) * scale,
      -(samples[s + 1] + jy - cy) * scale,
      (hash(i * 4.9) - 0.5) * 0.35,
    );
    // Lift the logo's colours a little so they glow on the dark background.
    put(
      c,
      i,
      Math.min(samples[s + 2] * 1.2 + 0.04, 1),
      Math.min(samples[s + 3] * 1.2 + 0.04, 1),
      Math.min(samples[s + 4] * 1.15 + 0.06, 1),
    );
  });
}

export function buildShape(name: Exclude<ShapeName, "logo">, count: number): ShapeData {
  switch (name) {
    case "sphere":
      return sphere(count);
    case "knot":
      return knot(count);
    case "wave":
      return wave(count);
    case "lattice":
      return lattice(count);
    case "helix":
      return helix(count);
    case "galaxy":
      return galaxy(count);
  }
}
