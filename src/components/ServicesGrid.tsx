import { useRef } from "react";
import { Code2, Smartphone, Database, RefreshCw, Check, type LucideIcon } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";

type Service = {
  icon: LucideIcon;
  title: string;
  desc: string;
  bullets: string[];
};

// eslint-disable-next-line react-refresh/only-export-components
export const services: Service[] = [
  {
    icon: Code2,
    title: "Website Development",
    desc: "Custom responsive websites and e-commerce platforms built with modern technologies and best practices.",
    bullets: ["Responsive & SEO-ready", "E-commerce platforms", "Modern type-safe stacks"],
  },
  {
    icon: Smartphone,
    title: "Mobile Application",
    desc: "Native and cross-platform iOS / Android apps designed for exceptional user experience and performance.",
    bullets: ["Native iOS & Android", "Cross-platform builds", "App Store launch support"],
  },
  {
    icon: Database,
    title: "ERP / CRM Solutions",
    desc: "Business management and workflow automation systems to streamline operations and boost productivity.",
    bullets: ["Workflow automation", "Custom dashboards", "Integrations & APIs"],
  },
  {
    icon: RefreshCw,
    title: "Application Modernisation",
    desc: "Re-platform legacy systems into reliable, scalable, and user-friendly digital solutions.",
    bullets: ["Legacy migrations", "Cloud-native rebuilds", "Performance & security"],
  },
];

const STACK_TOP = 110; // px from the top where cards come to rest
const STACK_STEP = 22; // each card rests slightly lower than the one before

/** Services as full-width cards that pile on top of each other while you scroll. */
export function ServicesGrid({ withHeader = true }: { withHeader?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Cards only stick from md up, so the stacking effect runs only there.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const inner = card.querySelector("[data-stack-inner]");
          gsap.to(inner, {
            scale: 1 - (cards.length - i) * 0.035,
            filter: "brightness(0.55)",
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: `top ${STACK_TOP + (i + 1) * STACK_STEP}px`,
              scrub: true,
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="services"
      className="relative py-28 md:py-36"
      {...particles("knot", { x: 0.3, scale: 0.9, opacity: 0.45 })}
    >
      <div className="shell">
        {withHeader && (
          <SectionHeader
            eyebrow="What we do"
            title={
              <>
                A full software company. <span className="text-gradient">One partner.</span>
              </>
            }
            description="Four disciplines, tightly integrated. We embed with your team and own the outcome end-to-end."
          />
        )}

        <div className={withHeader ? "mt-20" : ""}>
          {services.map((s, i) => (
            <div
              key={s.title}
              data-stack-card
              className="md:sticky mb-6 md:mb-[12vh] last:mb-0"
              style={{ top: STACK_TOP + i * STACK_STEP }}
            >
              <article
                data-stack-inner
                className="surface relative overflow-hidden rounded-[28px] p-8 md:p-14 origin-top will-change-transform shadow-[var(--shadow-elegant)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl"
                />
                <div className="relative grid md:grid-cols-12 gap-10 md:gap-8 md:min-h-[340px]">
                  <div className="md:col-span-7 flex flex-col">
                    <div className="h-14 w-14 rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25 flex items-center justify-center">
                      <s.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-auto pt-10 type-title font-display font-semibold">
                      {s.title}
                    </h3>
                    <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-xl">
                      {s.desc}
                    </p>
                  </div>
                  <div className="md:col-span-4 md:col-start-9 flex flex-col justify-end">
                    <ul className="border-t hairline">
                      {s.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-center gap-3 py-4 border-b hairline text-foreground/90"
                        >
                          <Check className="h-4 w-4 text-secondary flex-shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
