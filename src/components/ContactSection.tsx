import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { particles } from "@/lib/particles/bus";
import { SectionHeader } from "./Section";
import { Reveal } from "./fx/Motion";
import { leadsSupabase } from "@/lib/leads-supabase";

const services = [
  "Web Development",
  "Mobile Apps",
  "Business Automation",
  "UI/UX Design",
  "Not sure yet",
];
const budgets = ["< 10k", "15k – 25k", "25k – 75k", "75k – 150k", "150k+"];

export function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const company = String(data.get("company") || "").trim();
    const service = String(data.get("service") || "").trim();
    const budget = String(data.get("budget") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || name.length > 100) return toast.error("Please enter your name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error("Please enter a valid email");
    if (!message || message.length < 10)
      return toast.error("Please add a few details about your project");
    if (message.length > 2000) return toast.error("Message is too long");

    setLoading(true);
    try {
      const { error } = await leadsSupabase.from("leads").insert({
        name,
        email,
        company: company || null,
        service: service || null,
        budget: budget || null,
        message,
        source: "contact_form",
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 500) : null,
      });
      if (error) {
        console.error(error);
        toast.error("Something went wrong. Please try again.");
        return;
      }
      setSubmitted(true);
      toast.success("Message sent! We'll be in touch within one business day.");
      form.reset();
    } catch (err) {
      console.error(err);
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const contacts = [
    {
      icon: Mail,
      label: "Email",
      value: (
        <a href="mailto:info@appmatixsolutions.com" className="link-draw">
          info@appmatixsolutions.com
        </a>
      ),
    },
    {
      icon: Phone,
      label: "Phone",
      value: (
        <span className="whitespace-pre-line">
          +91 9544248794{"\n"}
          +91 8848012893{"\n"}
          +971 588355652
        </span>
      ),
    },
    { icon: MapPin, label: "Location", value: "Kochi · Dubai" },
  ];

  return (
    <section
      className="relative py-24 md:py-32"
      {...particles("galaxy", { x: -0.36, scale: 0.75, opacity: 0.4, tilt: 1.05 })}
    >
      <div className="shell">
        <SectionHeader
          eyebrow="Get in touch"
          title={
            <>
              Let's build something <span className="text-gradient">remarkable</span>.
            </>
          }
          description="Tell us a bit about your project. No NDAs, no sales calls — just a real conversation about what you're trying to build."
        />

        <div className="mt-20 grid lg:grid-cols-12 gap-12 lg:gap-10">
          <Reveal className="lg:col-span-4 border-t hairline">
            {contacts.map((c) => (
              <div key={c.label} className="flex items-start gap-4 py-7 border-b hairline">
                <c.icon className="h-5 w-5 mt-0.5 text-primary flex-shrink-0" />
                <div>
                  <div className="text-sm text-muted-foreground">{c.label}</div>
                  <div className="mt-1.5 text-lg font-medium">{c.value}</div>
                </div>
              </div>
            ))}
            <div className="py-7">
              <div className="text-sm text-muted-foreground">Response time</div>
              <div className="mt-1.5 flex items-center gap-2.5 text-lg font-medium">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                Within 1 business day
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7 lg:col-start-6">
            <div className="surface rounded-[28px] p-7 md:p-12">
              {submitted ? (
                <div className="text-center py-16">
                  <div className="mx-auto h-16 w-16 rounded-full bg-secondary/20 text-secondary flex items-center justify-center mb-6">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-3xl font-display font-semibold">Thanks for reaching out!</h3>
                  <p className="mt-3 text-muted-foreground max-w-sm mx-auto">
                    We've received your message and will respond within one business day.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-8 text-primary link-draw"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid sm:grid-cols-2 gap-8">
                    <Field
                      label="Name *"
                      name="name"
                      placeholder="Jane Doe"
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                    <Field
                      label="Email *"
                      name="email"
                      type="email"
                      placeholder="jane@company.com"
                      maxLength={200}
                      autoComplete="email"
                      required
                    />
                  </div>
                  <Field
                    label="Company"
                    name="company"
                    placeholder="Acme Inc."
                    maxLength={120}
                    autoComplete="organization"
                  />
                  <div className="grid sm:grid-cols-2 gap-8">
                    <SelectField label="Service" name="service" options={services} />
                    <SelectField label="Budget" name="budget" options={budgets} />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm text-muted-foreground">
                      Project details *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      required
                      maxLength={2000}
                      placeholder="Tell us about your goals, timeline, and what success looks like…"
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-5 text-lg font-semibold transition-shadow hover:shadow-[var(--shadow-glow)] disabled:opacity-60"
                  >
                    {loading ? (
                      "Sending…"
                    ) : (
                      <>
                        Send message
                        <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const inputClass =
  "mt-2 w-full bg-transparent border-0 border-b border-white/15 px-0 py-3 text-lg text-foreground placeholder:text-muted-foreground/50 outline-none transition-colors focus:border-primary focus-visible:outline-none";

function Field({
  label,
  name,
  ...props
}: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm text-muted-foreground">
        {label}
      </label>
      <input id={name} name={name} {...props} className={inputClass} />
    </div>
  );
}

function SelectField({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm text-muted-foreground">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className={`${inputClass} appearance-none cursor-pointer bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%2394a3b8' stroke-width='1.5'%3E%3Cpath d='m2 4 4 4 4-4'/%3E%3C/svg%3E")] bg-no-repeat bg-[right_0.25rem_center]`}
        defaultValue=""
      >
        <option value="" disabled className="bg-popover">
          Choose…
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-popover">
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
