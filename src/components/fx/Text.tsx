import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

type Tag = "h1" | "h2" | "h3" | "p" | "div" | "span";

/** Words wrapped in gradient spans keep the gradient after splitting. */
function carryGradient(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".text-gradient").forEach((g) => {
    const words = g.querySelectorAll<HTMLElement>(".split-word");
    if (!words.length) return;
    words.forEach((w) => w.classList.add("text-gradient"));
    g.classList.remove("text-gradient");
  });
}

/**
 * Headline that rises in word by word from behind a mask.
 * `immediate` plays on mount (hero); otherwise it plays when scrolled into view.
 */
export function SplitReveal({
  as = "h2",
  children,
  className,
  delay = 0,
  immediate = false,
  stagger = 0.06,
}: {
  as?: Tag;
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const Comp = as as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el, {
        type: "words",
        mask: "words",
        wordsClass: "split-word",
      });
      carryGradient(el);
      gsap.from(split.words, {
        yPercent: 115,
        rotate: 3,
        duration: 1.25,
        ease: "expo.out",
        stagger,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start: "top 85%", once: true },
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}

/** Paragraph whose words light up as it scrolls through the viewport. */
export function ScrollHighlight({
  children,
  className,
  as = "p",
}: {
  children: ReactNode;
  className?: string;
  as?: Tag;
}) {
  const ref = useRef<HTMLElement>(null);
  const Comp = as as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el, { type: "words", wordsClass: "split-word" });
      carryGradient(el);
      gsap.fromTo(
        split.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}
