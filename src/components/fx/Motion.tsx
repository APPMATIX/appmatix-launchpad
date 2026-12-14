import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion, isTouchDevice } from "@/lib/gsap";

/** Fades and lifts its direct children in sequence when the group scrolls into view. */
export function Reveal({
  children,
  className,
  y = 40,
  stagger = 0.08,
  delay = 0,
  immediate = false,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(el.children, {
        y,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Counts a stat like "50+", "98%" or "4.9★" up from zero when it enters view. */
export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^([\d.]+)(.*)$/);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !match || prefersReducedMotion()) return;
      const target = parseFloat(match[1]);
      const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
      const obj = { n: 0 };
      gsap.to(obj, {
        n: target,
        duration: 2.2,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = obj.n.toFixed(decimals) + match[2];
        },
      });
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

/** Pulls its child gently toward the cursor (mouse only). */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion() || isTouchDevice()) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * strength);
        yTo((e.clientY - r.top - r.height / 2) * strength);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );
  return (
    <span ref={ref} className={className ?? "inline-block"}>
      {children}
    </span>
  );
}
