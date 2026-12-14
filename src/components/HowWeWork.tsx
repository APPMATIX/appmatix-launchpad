import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";

const steps = [
  {
    n: "01",
    title: "Discover",
    desc: "We dig into your business, users, and constraints. You leave the kickoff with a clear plan, not a sales pitch.",
  },
  {
    n: "02",
    title: "Design",
    desc: "Rapid prototyping and design systems that align stakeholders before a single line of production code is written.",
  },
  {
    n: "03",
    title: "Build",
    desc: "Senior engineers ship in two-week iterations with continuous deployment and full visibility on Linear and Slack.",
  },
  {
    n: "04",
    title: "Launch & scale",
    desc: "We go live, monitor, and iterate. Then we hand over clean code and documentation — or stay on as your partner.",
  },
];

/** The four process steps, scrolled sideways while the section is pinned (desktop). */
export function HowWeWork() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current;
        if (!track) return;
        const distance = () => track.scrollWidth - window.innerWidth;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => -distance(), ease: "none" }, 0).to(
          "[data-progress]",
          { scaleX: 1, ease: "none" },
          0,
        );
        // Each step's number brightens as it passes the centre.
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
          gsap.fromTo(
            step.querySelector("[data-step-n]"),
            { opacity: 0.25 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: step,
                containerAnimation: tl,
                start: "left 75%",
                end: "left 35%",
                scrub: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="relative py-28 lg:py-0 lg:h-screen lg:flex lg:flex-col lg:justify-center overflow-hidden"
      {...particles("wave", { x: 0, y: -1.2, scale: 1.05, opacity: 0.6 })}
    >
      <div className="shell">
        <SectionHeader
          eyebrow="How we work"
          title={
            <>
              A predictable path from <span className="text-gradient">idea to launch</span>.
            </>
          }
          description="No mystery. No scope creep panic. Just a proven process that keeps you in control."
        />
      </div>

      <div
        ref={trackRef}
        className="mt-14 lg:mt-16 flex flex-col lg:flex-row gap-5 lg:gap-6 px-[clamp(1.25rem,4vw,3rem)] lg:pr-[20vw] lg:w-max"
      >
        {steps.map((s) => (
          <article
            key={s.n}
            data-step
            className="surface rounded-[24px] p-8 md:p-10 lg:w-[38vw] xl:w-[34vw] flex flex-col lg:min-h-[300px]"
          >
            <div className="flex items-start justify-between gap-6">
              <span
                data-step-n
                className="text-7xl md:text-8xl font-display font-semibold leading-none tracking-tighter text-gradient"
              >
                {s.n}
              </span>
              <span className="mt-2 text-sm text-muted-foreground">Step {Number(s.n)} of 4</span>
            </div>
            <h3 className="mt-auto pt-10 text-3xl md:text-4xl font-display font-semibold tracking-tight">
              {s.title}
            </h3>
            <p className="mt-4 text-muted-foreground leading-relaxed max-w-md">{s.desc}</p>
          </article>
        ))}
      </div>

      <div className="hidden lg:block shell mt-12">
        <div className="h-px bg-white/10 overflow-hidden">
          <div
            data-progress
            className="h-full bg-gradient-to-r from-primary to-secondary origin-left scale-x-0"
          />
        </div>
      </div>
    </section>
  );
}
