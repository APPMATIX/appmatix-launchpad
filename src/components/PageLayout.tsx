import { useRef, type ReactNode } from "react";
import { Toaster } from "sonner";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SplitReveal } from "./fx/Text";
import { Reveal } from "./fx/Motion";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { particleBus, particles, sceneFromElement } from "@/lib/particles/bus";
import type { ShapeName } from "@/lib/particles/shapes";
import { scrollToTop } from "@/lib/smooth-scroll";

export function PageLayout({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  // Each section with data-particles tells the particle field what to become.
  useGSAP(
    () => {
      const main = mainRef.current;
      if (!main) return;
      scrollToTop();

      const sections = Array.from(main.querySelectorAll<HTMLElement>("[data-particles]"));
      if (sections[0]) particleBus.request(sceneFromElement(sections[0]));
      sections.forEach((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) particleBus.request(sceneFromElement(el));
          },
        }),
      );

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);
      const t = window.setTimeout(refresh, 600);
      return () => {
        window.removeEventListener("load", refresh);
        window.clearTimeout(t);
      };
    },
    { scope: mainRef },
  );

  return (
    <div className="relative min-h-screen flex flex-col">
      <Navbar />
      <main ref={mainRef} className="flex-1">
        {children}
      </main>
      <Footer />
      <Toaster theme="dark" position="bottom-right" richColors />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  shape = "sphere",
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  shape?: ShapeName;
}) {
  return (
    <section
      className="relative min-h-[88vh] flex items-end pt-40 pb-20 md:pb-28"
      {...particles(shape, {
        x: 0.27,
        scale: shape === "galaxy" ? 0.8 : 0.95,
        opacity: 0.9,
        spin: shape !== "logo",
        tilt: shape === "galaxy" ? 1.05 : 0,
      })}
    >
      <div className="shell">
        <div className="max-w-4xl">
          <Reveal immediate delay={0.1}>
            <p className="flex items-center gap-3 text-sm text-primary mb-8">
              <span className="h-px w-10 bg-primary/60" />
              {eyebrow}
            </p>
          </Reveal>
          <SplitReveal
            as="h1"
            immediate
            delay={0.2}
            className="type-display font-display font-semibold"
          >
            {title}
          </SplitReveal>
          <Reveal immediate delay={0.7}>
            <p className="mt-8 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
              {description}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
