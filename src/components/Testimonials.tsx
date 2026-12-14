import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";

const testimonials = [
  {
    quote:
      "Appmatix Solutions shipped our MVP in eight weeks — pixel-perfect, fully tested, and on budget. They're now an extension of our product team.",
    name: "Sarah Chen",
    role: "Founder & CEO, Lumen Health",
  },
  {
    quote:
      "We've worked with five agencies over a decade. Appmatix Solutions is the first that delivered exactly what they promised, exactly when they said they would.",
    name: "Marcus Webb",
    role: "VP Engineering, Northwind Logistics",
  },
  {
    quote:
      "Their automation work cut our manual ops time by 70%. ROI was positive within the first quarter. Genuinely senior people who care about the outcome.",
    name: "Priya Raman",
    role: "Head of Operations, Forge Manufacturing",
  },
  {
    quote:
      "The design quality is what hooked us. The engineering quality is what made us renew. They treat your product like it's their own.",
    name: "David Okafor",
    role: "Product Lead, Pulse Analytics",
  },
];

const INTERVAL = 7000;

export function Testimonials() {
  const [i, setI] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const quoteRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const paused = hovered || !inView;

  // Auto-advance is driven by the progress bar's CSS animation, so pausing freezes both.
  useEffect(() => setAutoplay(!prefersReducedMotion()), []);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const next = () => setI((v) => (v + 1) % testimonials.length);

  // Each new quote rises in line by line.
  useGSAP(
    () => {
      const el = quoteRef.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el.querySelector("blockquote"), {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
      });
      gsap.from(split.lines, { yPercent: 105, duration: 1.1, stagger: 0.08, ease: "expo.out" });
      gsap.from(el.querySelector("figcaption"), { opacity: 0, y: 16, duration: 0.8, delay: 0.3 });
      return () => split.revert();
    },
    { dependencies: [i], scope: quoteRef, revertOnUpdate: true },
  );

  const t = testimonials[i];

  return (
    <section
      ref={sectionRef}
      className="relative py-28 md:py-40"
      {...particles("sphere", { x: -0.33, scale: 0.7, opacity: 0.45 })}
    >
      <div className="shell">
        <SectionHeader
          eyebrow="What clients say"
          title={
            <>
              Loved by founders and <span className="text-gradient">operators</span>.
            </>
          }
        />

        <div
          className="mt-16 lg:ml-[33%] max-w-4xl"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <div className="flex gap-1 mb-8" aria-label="5 out of 5 stars">
            {[...Array(5)].map((_, s) => (
              <Star key={s} className="h-5 w-5 fill-primary text-primary" />
            ))}
          </div>

          <figure ref={quoteRef} key={i} aria-live="polite">
            <blockquote className="type-lead font-display text-foreground">“{t.quote}”</blockquote>
            <figcaption className="mt-10 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-display font-semibold text-primary-foreground">
                {t.name.charAt(0)}
              </div>
              <div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-sm text-muted-foreground">{t.role}</div>
              </div>
            </figcaption>
          </figure>

          <div className="mt-14 grid grid-cols-4 gap-3">
            {testimonials.map((x, idx) => (
              <button
                key={x.name}
                onClick={() => setI(idx)}
                className="group text-left py-3"
                aria-label={`Show testimonial from ${x.name}`}
                aria-current={idx === i}
              >
                <span className="block h-px w-full bg-white/15 overflow-hidden">
                  <span
                    key={idx === i ? `on-${i}` : "off"}
                    className="block h-full bg-primary origin-left"
                    onAnimationEnd={idx === i ? next : undefined}
                    style={{
                      transform: idx < i || (idx === i && !autoplay) ? "scaleX(1)" : "scaleX(0)",
                      animationName: idx === i && autoplay ? "testimonial-progress" : "none",
                      animationDuration: `${INTERVAL}ms`,
                      animationTimingFunction: "linear",
                      animationFillMode: "forwards",
                      animationPlayState: paused ? "paused" : "running",
                    }}
                  />
                </span>
                <span
                  className={`mt-3 hidden sm:block text-sm transition-colors ${idx === i ? "text-foreground" : "text-muted-foreground group-hover:text-foreground/80"}`}
                >
                  {x.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes testimonial-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }`}</style>
    </section>
  );
}
