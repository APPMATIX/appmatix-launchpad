import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { particleBus, type ParticleScene } from "@/lib/particles/bus";
import {
  buildShape,
  hash,
  logoShape,
  type ShapeData,
  type ShapeName,
} from "@/lib/particles/shapes";
import logoUrl from "@/assets/logo.png";

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aColFrom;
  attribute vec3 aColTo;
  attribute float aRand;

  uniform float uProgress;
  uniform float uTime;
  uniform float uFlow;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uAspect;
  uniform float uMouseStrength;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Each particle starts and lands at a slightly different moment.
    float p = clamp(uProgress * 1.4 - aRand * 0.4, 0.0, 1.0);
    p = p * p * (3.0 - 2.0 * p);
    vec3 pos = mix(aFrom, aTo, p);

    // Mid-flight bulge plus a continuous gentle flow field.
    float flight = sin(p * 3.14159);
    vec3 flow = vec3(
      sin(pos.y * 1.7 + uTime * 0.55 + aRand * 6.2),
      cos(pos.x * 1.3 + uTime * 0.45 + aRand * 4.1),
      sin(pos.z * 1.5 + uTime * 0.65 + aRand * 5.3)
    );
    pos += flow * (uFlow * 0.07 + flight * 0.9 * aRand);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // Push particles away from the cursor, measured in screen space.
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
    float f = smoothstep(0.32, 0.0, length(d)) * uMouseStrength;
    gl_Position.xy += normalize(d + 1e-5) / vec2(uAspect, 1.0) * f * 0.12 * gl_Position.w;

    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) / -mv.z;
    vColor = mix(aColFrom, aColTo, p);
    vAlpha = 0.55 + aRand * 0.45 + f * 0.6;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`;

const FOV = 45;
const CAM_Z = 9;

export function ParticleField() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = prefersReducedMotion();
    const small = window.innerWidth < 768;
    const COUNT = small ? 6000 : 14000;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      return; // No WebGL: the site works without the particle layer.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      FOV,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, CAM_Z);
    camera.lookAt(0, 0, 0);

    // Outer group: placement (position/scale). Tilt group: pointer parallax. Spin group: rotation.
    const place = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    place.add(tilt);
    tilt.add(spin);
    scene.add(place);

    // Start as a wide, scattered cloud so the first shape visibly assembles.
    const start = new Float32Array(COUNT * 3);
    const startCol = new Float32Array(COUNT * 3);
    const rand = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const r = 6 + hash(i * 0.71) * 8;
      const th = hash(i * 1.93) * Math.PI * 2;
      const ph = Math.acos(2 * hash(i * 2.57) - 1);
      start[i * 3] = r * Math.sin(ph) * Math.cos(th);
      start[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      start[i * 3 + 2] = r * Math.cos(ph) - 4;
      startCol.set([0.055, 0.647, 0.914], i * 3);
      rand[i] = hash(i * 9.37);
    }

    const geometry = new THREE.BufferGeometry();
    const aFrom = new THREE.BufferAttribute(start.slice(), 3);
    const aTo = new THREE.BufferAttribute(start.slice(), 3);
    const aColFrom = new THREE.BufferAttribute(startCol.slice(), 3);
    const aColTo = new THREE.BufferAttribute(startCol.slice(), 3);
    geometry.setAttribute("position", new THREE.BufferAttribute(start, 3));
    geometry.setAttribute("aFrom", aFrom);
    geometry.setAttribute("aTo", aTo);
    geometry.setAttribute("aColFrom", aColFrom);
    geometry.setAttribute("aColTo", aColTo);
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));

    const uniforms = {
      uProgress: { value: 1 },
      uTime: { value: 0 },
      uFlow: { value: reduced ? 0 : 1 },
      uSize: { value: small ? 30 : 26 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uAspect: { value: window.innerWidth / window.innerHeight },
      uMouseStrength: { value: 0 },
      uOpacity: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    spin.add(points);

    // --- Shapes -------------------------------------------------------------
    const cache = new Map<ShapeName, ShapeData>();
    let logoPromise: Promise<ShapeData> | null = null;
    const getShape = async (name: ShapeName) => {
      const hit = cache.get(name);
      if (hit) return hit;
      let data: ShapeData;
      if (name === "logo") {
        logoPromise ??= logoShape(logoUrl, COUNT).catch(() => buildShape("sphere", COUNT));
        data = await logoPromise;
      } else data = buildShape(name, COUNT);
      cache.set(name, data);
      return data;
    };

    let targetShape: ShapeName | null = null;
    let morphTween: gsap.core.Tween | null = null;
    const spinSpeed = { v: 0 };

    // Writes the positions/colours currently on screen into aFrom/aColFrom.
    const snapshot = () => {
      const t = uniforms.uProgress.value;
      const f = aFrom.array as Float32Array;
      const to = aTo.array as Float32Array;
      const cf = aColFrom.array as Float32Array;
      const ct = aColTo.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        let p = Math.min(Math.max(t * 1.4 - rand[i] * 0.4, 0), 1);
        p = p * p * (3 - 2 * p);
        for (let k = 0; k < 3; k++) {
          const j = i * 3 + k;
          f[j] += (to[j] - f[j]) * p;
          cf[j] += (ct[j] - cf[j]) * p;
        }
      }
      aFrom.needsUpdate = true;
      aColFrom.needsUpdate = true;
    };

    const visibleWidth = () =>
      2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect;

    let currentScene: ParticleScene | null = null;
    let disposed = false;
    const ctx = gsap.context(() => {});

    const applyScene = async (s: ParticleScene) => {
      currentScene = s;
      const desktop = window.innerWidth >= 1024;
      const dur = reduced ? 0 : 1.8;

      // Tweens go into this component's own context: the request may arrive while a
      // page's GSAP context is running, and that context would kill them when it reverts.
      ctx.add(() => {
        gsap.to(place.position, {
          x: desktop ? s.x * visibleWidth() : 0,
          y: s.y,
          duration: dur,
          ease: "power3.inOut",
          overwrite: true,
        });
        // Narrow screens: shrink so the shape (≈4.6 units wide) fits within the viewport.
        const sc = s.scale * (desktop ? 1 : Math.min(0.8, (visibleWidth() * 0.9) / 4.6));
        gsap.to(place.scale, {
          x: sc,
          y: sc,
          z: sc,
          duration: dur,
          ease: "power3.inOut",
          overwrite: true,
        });
        gsap.to(place.rotation, {
          x: s.tilt,
          duration: dur,
          ease: "power3.inOut",
          overwrite: true,
        });
        gsap.to(uniforms.uOpacity, {
          value: s.opacity * (desktop ? 1 : 0.42),
          duration: reduced ? 0 : 1.2,
          overwrite: true,
        });

        // Rotation: keep the logo facing forward; let other shapes turn.
        if (s.spin && !reduced) gsap.to(spinSpeed, { v: 0.12, duration: 1.5, overwrite: true });
        else {
          gsap.to(spinSpeed, { v: 0, duration: 0.6, overwrite: true });
          const turn = Math.PI * 2;
          gsap.to(spin.rotation, {
            y: Math.round(spin.rotation.y / turn) * turn,
            x: 0,
            duration: dur,
            ease: "power3.inOut",
            overwrite: true,
          });
        }
      });

      if (s.shape === targetShape) return;
      targetShape = s.shape;
      const data = await getShape(s.shape);
      // Stop if a newer request arrived while loading, or this field was torn down.
      if (targetShape !== s.shape || disposed) return;

      morphTween?.kill();
      snapshot();
      (aTo.array as Float32Array).set(data.positions);
      (aColTo.array as Float32Array).set(data.colors);
      aTo.needsUpdate = true;
      aColTo.needsUpdate = true;
      uniforms.uProgress.value = 0;
      ctx.add(() => {
        morphTween = gsap.to(uniforms.uProgress, {
          value: 1,
          duration: reduced ? 0 : 2.4,
          ease: "power2.inOut",
        });
      });
    };

    const unsubscribe = particleBus.subscribe((s) => void applyScene(s));

    // --- Input --------------------------------------------------------------
    const mouseTarget = new THREE.Vector2(9, 9);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseTarget.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
      );
    };
    const onLeave = () => mouseTarget.set(9, 9);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      uniforms.uAspect.value = w / h;
      if (currentScene) void applyScene(currentScene);
    };
    window.addEventListener("resize", onResize);

    // --- Loop ---------------------------------------------------------------
    const timer = new THREE.Timer();
    let lastScroll = window.scrollY;
    let scrollEnergy = 0;

    renderer.setAnimationLoop((time) => {
      timer.update(time);
      const dt = Math.min(timer.getDelta(), 0.05);
      uniforms.uTime.value += dt;

      if (!reduced) {
        const sy = window.scrollY;
        scrollEnergy = Math.min(scrollEnergy * 0.92 + Math.abs(sy - lastScroll) * 0.004, 3);
        lastScroll = sy;
        uniforms.uFlow.value = 1 + scrollEnergy;

        spin.rotation.y += spinSpeed.v * dt + scrollEnergy * 0.004;
        const m = uniforms.uMouse.value;
        const tracking = mouseTarget.x < 5;
        if (tracking) {
          if (m.x > 5) m.copy(mouseTarget);
          m.lerp(mouseTarget, 0.12);
        }
        uniforms.uMouseStrength.value +=
          ((tracking ? 1 : 0) - uniforms.uMouseStrength.value) * 0.06;
        const tx = tracking ? mouseTarget.y * 0.12 : 0;
        const ty = tracking ? mouseTarget.x * 0.18 : 0;
        tilt.rotation.x += (-tx - tilt.rotation.x) * 0.04;
        tilt.rotation.y += (ty - tilt.rotation.y) * 0.04;
      }

      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      unsubscribe();
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      morphTween?.kill();
      ctx.kill();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
