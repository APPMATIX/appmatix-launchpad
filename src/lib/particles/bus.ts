import type { ShapeName } from "./shapes";

/** What the particle field should show for the section currently in view. */
export type ParticleScene = {
  shape: ShapeName;
  /** Horizontal offset as a fraction of the visible width (−0.5 … 0.5). Desktop only. */
  x: number;
  y: number;
  scale: number;
  opacity: number;
  spin: boolean;
  /** Tilt toward the camera, in radians (lets flat shapes like the galaxy be seen from above). */
  tilt: number;
};

type Listener = (scene: ParticleScene) => void;

const listeners = new Set<Listener>();
let last: ParticleScene | null = null;

export const particleBus = {
  request(scene: ParticleScene) {
    last = scene;
    // Deliver after the caller returns. Requests often come from inside a page's GSAP
    // context; tweens created there would be adopted by it and killed when it reverts.
    queueMicrotask(() => {
      if (last === scene) listeners.forEach((l) => l(scene));
    });
  },
  subscribe(l: Listener) {
    listeners.add(l);
    if (last) l(last);
    return () => {
      listeners.delete(l);
    };
  },
};

/** Reads a scene from a section's data-particles-* attributes. */
export function sceneFromElement(el: HTMLElement): ParticleScene {
  const d = el.dataset;
  return {
    shape: (d.particles as ShapeName) || "sphere",
    x: Number(d.px ?? 0),
    y: Number(d.py ?? 0),
    scale: Number(d.pscale ?? 1),
    opacity: Number(d.popacity ?? 0.55),
    spin: d.pspin !== "0",
    tilt: Number(d.ptilt ?? 0),
  };
}

/** Spread onto a section to give it a particle scene. */
export function particles(
  shape: ShapeName,
  opts: Partial<Omit<ParticleScene, "shape">> = {},
): Record<string, string> {
  return {
    "data-particles": shape,
    "data-px": String(opts.x ?? 0),
    "data-py": String(opts.y ?? 0),
    "data-pscale": String(opts.scale ?? 1),
    "data-popacity": String(opts.opacity ?? 0.55),
    "data-pspin": opts.spin === false ? "0" : "1",
    "data-ptilt": String(opts.tilt ?? 0),
  };
}
