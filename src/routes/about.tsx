import { createFileRoute } from "@tanstack/react-router";
import { Compass, Heart, Lightbulb, Target } from "lucide-react";
import { PageLayout, PageHero } from "@/components/PageLayout";
import { CTABanner } from "@/components/CTABanner";
import { Testimonials } from "@/components/Testimonials";
import { ScrollHighlight, SplitReveal } from "@/components/fx/Text";
import { Reveal } from "@/components/fx/Motion";
import { particles } from "@/lib/particles/bus";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Appmatix Solutions" },
      {
        name: "description",
        content:
          "Meet the senior team behind Appmatix Solutions — engineers and designers building software that lasts.",
      },
      { property: "og:title", content: "About Appmatix Solutions" },
      {
        property: "og:description",
        content: "A software company built by engineers, run for founders.",
      },
    ],
  }),
  component: AboutPage,
});

const values = [
  {
    icon: Heart,
    title: "Care deeply",
    desc: "We treat every project like our own. Cutting corners isn't part of our toolkit.",
  },
  {
    icon: Compass,
    title: "Tell the truth",
    desc: "Honest timelines, honest budgets, honest feedback — even when it's inconvenient.",
  },
  {
    icon: Lightbulb,
    title: "Stay curious",
    desc: "We keep learning, evolving the stack, and challenging defaults so your product doesn't age out.",
  },
  {
    icon: Target,
    title: "Ship outcomes",
    desc: "Code is a means, not an end. We measure success by your business results.",
  },
];

function AboutPage() {
  return (
    <PageLayout>
      <PageHero
        eyebrow="About us"
        shape="logo"
        title={
          <>
            A small team with <span className="text-gradient">big standards</span>.
          </>
        }
        description="Appmatix Solutions is a full-service software company founded by engineers and operators. We build reliable, scalable, and user-friendly digital products that help businesses innovate, grow, and streamline their operations."
      />

      <section
        className="relative py-24 md:py-36"
        {...particles("sphere", { x: 0.34, scale: 0.75, opacity: 0.35 })}
      >
        <div className="shell">
          <ScrollHighlight className="type-lead font-display font-medium max-w-5xl">
            We're a tight crew of twelve — engineers, designers, and product strategists —
            distributed across three continents. Every person on our team has shipped production
            software for a decade or more. There are no juniors, no offshoring, and no "resource
            managers" between you and the people doing the work.
          </ScrollHighlight>

          <Reveal className="mt-20 grid md:grid-cols-2 gap-10 md:gap-16 max-w-5xl md:ml-auto text-lg leading-relaxed text-muted-foreground">
            <p>
              Our clients are founders, operators, and product leaders at small and mid-sized
              businesses who need real software, fast, without the agency overhead. We've helped
              logistics startups scale to enterprise, manufacturers automate decades-old workflows,
              and healthcare teams ship HIPAA-compliant apps in weeks.
            </p>
            <p>
              We work in two-week iterations with full transparency. You see what we see — live
              boards, weekly demos, and a direct line to the engineers building your product. When
              we commit to a date, we hit it. When we say something will work, it works.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="relative py-24 md:py-36"
        {...particles("helix", { x: 0.34, scale: 0.85, opacity: 0.4 })}
      >
        <div className="shell">
          <SplitReveal className="type-display font-display font-semibold max-w-3xl">
            What we <span className="text-gradient">stand for</span>.
          </SplitReveal>
          <Reveal
            stagger={0.08}
            className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l hairline bg-background/40 backdrop-blur-sm"
          >
            {values.map((v) => (
              <div key={v.title} className="group border-r border-b hairline p-8 md:p-10">
                <v.icon className="h-6 w-6 text-primary transition-transform duration-500 group-hover:-translate-y-1" />
                <h3 className="mt-12 text-2xl font-display font-semibold tracking-tight">
                  {v.title}
                </h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <Testimonials />
      <CTABanner />
    </PageLayout>
  );
}
