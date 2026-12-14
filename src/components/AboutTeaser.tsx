import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { particles } from "@/lib/particles/bus";
import { ScrollHighlight } from "./fx/Text";
import { Counter, Reveal } from "./fx/Motion";

const stats = [
  { n: "50+", l: "Projects shipped" },
  { n: "12", l: "Senior engineers" },
  { n: "98%", l: "On-time delivery" },
  { n: "4.9★", l: "Client rating" },
];

export function AboutTeaser() {
  return (
    <section
      className="relative py-28 md:py-40"
      {...particles("sphere", { x: 0.3, scale: 0.85, opacity: 0.35 })}
    >
      <div className="shell">
        <Reveal>
          <p className="flex items-center gap-3 text-sm text-primary mb-10">
            <span className="h-px w-10 bg-primary/60" />
            About Appmatix Solutions
          </p>
        </Reveal>

        <ScrollHighlight as="h2" className="type-display font-display font-semibold max-w-5xl">
          A software company built by engineers, run for{" "}
          <span className="text-gradient">founders</span>.
        </ScrollHighlight>

        <div className="mt-20 grid lg:grid-cols-12 gap-14 lg:gap-10">
          <Reveal className="lg:col-span-6 space-y-5">
            <p className="text-lg md:text-xl text-foreground/85 leading-relaxed">
              Appmatix Solutions is a full-service software company specializing in custom web
              applications, mobile applications, and end-to-end software services. Our mission is to
              help businesses innovate, grow, and streamline their operations through reliable,
              scalable, and user-friendly digital solutions.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              No offshore handoffs. No bait-and-switch. Just a tight team that takes ownership of
              your product and treats deadlines like promises.
            </p>
            <Link
              to="/about"
              className="group inline-flex items-center gap-2 pt-3 text-primary font-semibold"
            >
              <span className="link-draw">Read our story</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          </Reveal>

          <Reveal className="lg:col-span-5 lg:col-start-8 grid grid-cols-2 border-t border-l hairline">
            {stats.map((s) => (
              <div key={s.l} className="border-r border-b hairline p-6 md:p-8">
                <Counter
                  value={s.n}
                  className="block text-5xl md:text-6xl font-display font-semibold tracking-tight text-gradient"
                />
                <div className="mt-3 text-sm text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
