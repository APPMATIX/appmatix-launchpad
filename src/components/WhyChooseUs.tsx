import { useRef, type PointerEvent } from "react";
import { Shield, Zap, Users, Eye, GitBranch, Clock } from "lucide-react";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";
import { Reveal } from "./fx/Motion";

const reasons = [
  {
    icon: Users,
    title: "Senior team only",
    desc: "No juniors learning on your dime. Every engineer has 6+ years shipping production software.",
  },
  {
    icon: Clock,
    title: "Predictable timelines",
    desc: "We commit to dates and hit them. If we miss, you don't pay for the slip — written into every contract.",
  },
  {
    icon: Eye,
    title: "Radical transparency",
    desc: "Live Linear board, weekly demos, and direct Slack access. You always know what's next.",
  },
  {
    icon: Shield,
    title: "Code you own",
    desc: "Clean, documented, and yours from day one. Hand off to an in-house team whenever you're ready.",
  },
  {
    icon: Zap,
    title: "Fast and lean",
    desc: 'Two-week iterations. Real software in your hands by week four. No three-month "discovery" phases.',
  },
  {
    icon: GitBranch,
    title: "Built to scale",
    desc: "Architectures that grow with you — from MVP to millions of users without a costly rewrite.",
  },
];

/** A light that follows the cursor across the grid cell. */
function Cell({ r }: { r: (typeof reasons)[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - b.left}px`);
    el.style.setProperty("--my", `${e.clientY - b.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className="group relative border-r border-b hairline p-8 md:p-10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(360px circle at var(--mx) var(--my), oklch(0.7 0.16 232 / 0.12), transparent 70%)",
        }}
      />
      <div className="relative">
        <r.icon className="h-6 w-6 text-secondary transition-transform duration-500 group-hover:-translate-y-1" />
        <h3 className="mt-10 text-xl md:text-2xl font-display font-semibold tracking-tight">
          {r.title}
        </h3>
        <p className="mt-3 text-muted-foreground leading-relaxed">{r.desc}</p>
      </div>
    </div>
  );
}

export function WhyChooseUs() {
  return (
    <section
      className="relative py-28 md:py-40"
      {...particles("helix", { x: 0.34, scale: 0.9, opacity: 0.4 })}
    >
      <div className="shell">
        <SectionHeader
          eyebrow="Why Appmatix Solutions"
          title={
            <>
              The agency you wish you'd <span className="text-gradient">hired sooner</span>.
            </>
          }
          description="We exist because most software shops over-promise, under-deliver, and disappear. We do the opposite."
        />

        <Reveal
          stagger={0.07}
          className="mt-20 grid md:grid-cols-2 lg:grid-cols-3 border-t border-l hairline bg-background/40 backdrop-blur-sm"
        >
          {reasons.map((r) => (
            <Cell key={r.title} r={r} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
