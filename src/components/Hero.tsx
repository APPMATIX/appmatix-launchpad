import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Star } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { particles } from "@/lib/particles/bus";
import { SplitReveal } from "./fx/Text";
import { Magnetic, Reveal } from "./fx/Motion";

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // As the hero scrolls away its content drifts up and fades, handing over to the next section.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to("[data-hero-content]", {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-scroll-line]", {
        scaleY: 0,
        transformOrigin: "bottom",
        repeat: -1,
        duration: 1.6,
        ease: "power2.inOut",
        yoyo: true,
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="relative min-h-[100svh] flex items-center pt-28 pb-24"
      {...particles("logo", { x: 0.25, y: 0.1, scale: 1.05, opacity: 1, spin: false })}
    >
      <div data-hero-content className="shell">
        <div className="max-w-[54rem]">
          <Reveal immediate delay={0.15}>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur px-4 py-1.5 text-sm text-foreground/85">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-primary" />
              </span>
              Full-service software solutions company
            </p>
          </Reveal>

          <SplitReveal
            as="h1"
            immediate
            delay={0.3}
            stagger={0.07}
            className="mt-8 type-hero font-display font-semibold"
          >
            We build software that <span className="text-gradient">moves businesses</span> forward.
          </SplitReveal>

          <Reveal immediate delay={0.95}>
            <p className="mt-8 text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Web apps, mobile experiences, and automation systems — engineered by a senior team and
              shipped on a predictable timeline. No bloat, no black boxes, no surprises.
            </p>
          </Reveal>

          <Reveal immediate delay={1.1} className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full pl-7 pr-6 py-4 font-semibold transition-shadow hover:shadow-[var(--shadow-glow)]"
              >
                Start your project
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] backdrop-blur px-7 py-4 font-semibold transition-colors hover:border-primary/60 hover:bg-primary/10"
              >
                See our work
              </Link>
            </Magnetic>
          </Reveal>

          <Reveal
            immediate
            delay={1.3}
            stagger={0.1}
            className="mt-16 grid grid-cols-3 max-w-xl border-t hairline"
          >
            <div className="pt-5 pr-4">
              <div className="text-2xl md:text-3xl font-display font-semibold">50+</div>
              <div className="mt-1 text-xs md:text-sm text-muted-foreground">projects shipped</div>
            </div>
            <div className="pt-5 px-4 border-l hairline">
              <div className="flex items-center gap-1.5 text-2xl md:text-3xl font-display font-semibold">
                4.9 <Star className="h-4 w-4 fill-primary text-primary" />
              </div>
              <div className="mt-1 text-xs md:text-sm text-muted-foreground">avg client rating</div>
            </div>
            <div className="pt-5 pl-4 border-l hairline">
              <div className="text-2xl md:text-3xl font-display font-semibold">SMBs</div>
              <div className="mt-1 text-xs md:text-sm text-muted-foreground">trusted worldwide</div>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="absolute bottom-8 right-[clamp(1.25rem,4vw,3rem)] hidden lg:[@media(min-height:820px)]:flex flex-col items-center gap-3 text-xs text-muted-foreground">
        <span>Scroll</span>
        <span className="relative h-12 w-px bg-white/10 overflow-hidden">
          <span data-scroll-line className="absolute inset-0 bg-primary" />
        </span>
      </div>
    </section>
  );
}
