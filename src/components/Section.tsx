import { type ReactNode } from "react";
import { SplitReveal } from "./fx/Text";
import { Reveal } from "./fx/Motion";

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={`max-w-4xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <Reveal>
          <p
            className={`flex items-center gap-3 text-sm text-primary mb-6 ${center ? "justify-center" : ""}`}
          >
            <span className="h-px w-10 bg-primary/60" />
            {eyebrow}
          </p>
        </Reveal>
      )}
      <SplitReveal as="h2" className="type-display font-display font-semibold">
        {title}
      </SplitReveal>
      {description && (
        <Reveal delay={0.2}>
          <p
            className={`mt-7 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl ${center ? "mx-auto" : ""}`}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
