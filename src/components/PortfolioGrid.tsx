import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";
import { SplitReveal } from "./fx/Text";
import { Reveal } from "./fx/Motion";
import orderManagerDashboard from "@/assets/order-manager-dashboard.png";
import VISAMATE from "@/assets/VISA-MATE.png";

export type PortfolioItem = {
  title: string;
  tag: string;
  desc: string;
  color: string;
  year: string;
  href: string;
  category: "Product" | "Service";
  image?: string;
};

// eslint-disable-next-line react-refresh/only-export-components
export const products: PortfolioItem[] = [
  {
    title: "B2B Order Manager",
    tag: "Web Application",
    desc: "Wholesale invoice generation and B2B customer management — order workflow, inventory, CRM, invoicing, and sales analytics in one place.",
    color: "from-teal-500/30 to-emerald-500/10",
    year: "2026",
    href: "https://ordermanager.appmatixsolutions.com/login",
    category: "Product",
    image: orderManagerDashboard,
  },
  {
    title: "Visa Mate | Expat Concierge ",
    tag: "Web Application",
    desc: "VisaMate (identified as  Expat Concierge ) is a comprehensive digital platform designed to assist expatriates, particularly those targeting the UAE market. ",
    color: "from-teal-500/30 to-emerald-500/10",
    year: "2026",
    href: "https://visamate.appmatixsolutions.com/dashboard",

    category: "Product",
    image: VISAMATE,
  },
];

// eslint-disable-next-line react-refresh/only-export-components
export const servicesPortfolio: PortfolioItem[] = [];

// eslint-disable-next-line react-refresh/only-export-components
export const projects: PortfolioItem[] = [...products, ...servicesPortfolio];

/** A project shown large: the screenshot is unveiled and drifts as it scrolls by. */
function ProjectRow({ p, i }: { p: PortfolioItem; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const flip = i % 2 === 1;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-media]",
        { clipPath: "inset(14% 10% 14% 10% round 28px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 95%", end: "top 35%", scrub: true },
        },
      );
      gsap.fromTo(
        "[data-media] img",
        { scale: 1.2, yPercent: -6 },
        {
          scale: 1.02,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    },
    { scope: ref },
  );

  const external = p.href.startsWith("http");
  return (
    <a
      ref={ref}
      href={p.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="group grid lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-[28px]"
    >
      <div
        data-media
        className={`relative lg:col-span-7 aspect-[16/10] overflow-hidden rounded-[28px] bg-gradient-to-br ${p.color} ring-1 ring-white/10 ${flip ? "lg:order-2" : ""}`}
      >
        {p.image ? (
          <img
            src={p.image}
            alt={`${p.title} preview`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-top will-change-transform"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-8xl font-display font-bold text-foreground/10">
            {p.title.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
        <span className="absolute bottom-5 right-5 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center scale-0 group-hover:scale-100 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]">
          <ArrowUpRight className="h-6 w-6" />
        </span>
      </div>

      <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="text-primary">{p.tag}</span>
          <span className="h-px w-6 bg-white/20" />
          <span>{p.year}</span>
        </div>
        <h3 className="mt-5 type-title font-display font-semibold">{p.title.trim()}</h3>
        <p className="mt-5 text-lg text-muted-foreground leading-relaxed">{p.desc}</p>
        <span className="mt-8 inline-flex items-center gap-2 font-semibold text-foreground">
          <span className="link-draw group-hover:[background-size:100%_1px]">Visit project</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
        </span>
      </div>
    </a>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-[24px] border border-dashed border-white/15 p-12 text-center text-muted-foreground">
      <p>No {label.toLowerCase()} to show yet — check back soon.</p>
    </div>
  );
}

function List({ items, label }: { items: PortfolioItem[]; label: string }) {
  if (items.length === 0) return <EmptyState label={label} />;
  return (
    <div className="space-y-24 md:space-y-36">
      {items.map((p, i) => (
        <ProjectRow key={p.title} p={p} i={i} />
      ))}
    </div>
  );
}

export function PortfolioGrid({
  limit,
  withHeader = true,
}: {
  limit?: number;
  withHeader?: boolean;
}) {
  const sceneProps = particles("lattice", { x: 0, scale: 1.2, opacity: 0.2 });

  // Teaser mode (homepage): a single list, capped by `limit`.
  if (typeof limit === "number") {
    return (
      <section className="relative py-28 md:py-40" {...sceneProps}>
        <div className="shell">
          {withHeader && (
            <SectionHeader
              eyebrow="Selected work"
              title={
                <>
                  Projects we're <span className="text-gradient">proud of</span>.
                </>
              }
              description="A glimpse of the products and services we've shipped."
            />
          )}
          <div className="mt-20">
            <List items={projects.slice(0, limit)} label="Projects" />
          </div>
        </div>
      </section>
    );
  }

  // Full portfolio: Products first, then Services.
  return (
    <section className="relative py-24 md:py-32" {...sceneProps}>
      <div className="shell space-y-28 md:space-y-40">
        {withHeader && (
          <SectionHeader
            eyebrow="Selected work"
            title={
              <>
                Projects we're <span className="text-gradient">proud of</span>.
              </>
            }
            description="Our shipped products and the services we deliver to clients."
          />
        )}

        <div>
          <Reveal>
            <p className="text-sm text-primary">Products</p>
          </Reveal>
          <SplitReveal className="mt-3 mb-14 type-title font-display font-semibold">
            Built by <span className="text-gradient">Appmatix Solutions</span>
          </SplitReveal>
          <List items={products} label="Products" />
        </div>

        <div>
          <Reveal>
            <p className="text-sm text-secondary">Services</p>
          </Reveal>
          <SplitReveal className="mt-3 mb-14 type-title font-display font-semibold">
            Client <span className="text-gradient">engagements</span>
          </SplitReveal>
          <List items={servicesPortfolio} label="Service projects" />
        </div>
      </div>
    </section>
  );
}
