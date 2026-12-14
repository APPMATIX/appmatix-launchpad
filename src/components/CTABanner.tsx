import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { particles } from "@/lib/particles/bus";
import { SplitReveal } from "./fx/Text";
import { Magnetic, Reveal } from "./fx/Motion";

/** Closing call to action; the particle field becomes a slowly turning galaxy behind it. */
export function CTABanner() {
  return (
    <section
      className="relative min-h-[90vh] flex items-center py-32"
      {...particles("galaxy", { x: 0, y: -0.3, scale: 1.1, opacity: 0.85, tilt: 1.05 })}
    >
      <div className="shell text-center">
        <SplitReveal
          as="h2"
          className="type-hero font-display font-semibold max-w-5xl mx-auto"
          stagger={0.08}
        >
          Ready to build something that lasts?
        </SplitReveal>
        <Reveal delay={0.3}>
          <p className="mt-8 text-lg md:text-xl text-foreground/75 max-w-2xl mx-auto leading-relaxed">
            Tell us about your project. We'll come back within one business day with honest, useful
            next steps.
          </p>
        </Reveal>
        <Reveal delay={0.45} className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <Magnetic>
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full pl-8 pr-7 py-5 text-lg font-semibold transition-shadow hover:shadow-[var(--shadow-glow)]"
            >
              Start a project
              <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] backdrop-blur px-8 py-5 text-lg font-semibold transition-colors hover:border-primary/60 hover:bg-primary/10"
            >
              Explore services
            </Link>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}
