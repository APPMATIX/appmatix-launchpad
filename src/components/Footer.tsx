import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Instagram, Linkedin, Facebook, Mail } from "lucide-react";
import logo from "@/assets/logo.png";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const socials = [
  {
    Icon: Instagram,
    href: "https://www.instagram.com/appmatix_solutions?igsh=MTh0dXBzOHRhMWVsbw==",
    label: "Instagram",
  },
  {
    Icon: Linkedin,
    href: "https://www.linkedin.com/company/appmatix-solutions/",
    label: "LinkedIn",
  },
  { Icon: Facebook, href: "https://www.facebook.com/share/1Do3tCCYBF/", label: "Facebook" },
  { Icon: Mail, href: "mailto:info@appmatixsolutions.com", label: "Email" },
];

export function Footer() {
  const ref = useRef<HTMLElement>(null);

  // The oversized wordmark slides up into place as the footer arrives.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-wordmark]", {
        yPercent: 60,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });
    },
    { scope: ref },
  );

  return (
    <footer
      ref={ref}
      className="relative border-t hairline bg-background/80 backdrop-blur-md overflow-hidden"
    >
      <div className="shell pt-20 pb-10">
        <div className="grid md:grid-cols-12 gap-12">
          <div className="md:col-span-6">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img src={logo} alt="Appmatix Solutions" className="h-10 w-10" />
              <span className="text-2xl font-display font-semibold">Appmatix Solutions</span>
            </Link>
            <p className="mt-5 text-muted-foreground max-w-md leading-relaxed">
              We design and ship software that moves businesses forward — web apps, mobile
              experiences, and automation systems engineered by a senior team.
            </p>
            <div className="flex items-center gap-3 mt-8">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="h-11 w-11 rounded-full border hairline flex items-center justify-center text-muted-foreground hover:text-primary-foreground hover:bg-primary hover:border-primary transition-all duration-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm text-muted-foreground mb-5">Company</h4>
            <ul className="space-y-3">
              {[
                { to: "/about", label: "About" },
                { to: "/services", label: "Services" },
                { to: "/portfolio", label: "Portfolio" },
                { to: "/contact", label: "Contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-draw text-foreground/85 hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm text-muted-foreground mb-5">Get in touch</h4>
            <ul className="space-y-3 text-foreground/85">
              <li>
                <a href="mailto:info@appmatixsolutions.com" className="link-draw">
                  info@appmatixsolutions.com
                </a>
              </li>
              <li className="whitespace-pre-line">
                +91 9544248794{"\n"}
                +91 8848012893{"\n"}
                +971 588355652
              </li>
              <li>Kochi · Dubai</li>
            </ul>
          </div>
        </div>

        <div
          data-wordmark
          aria-hidden="true"
          className="mt-20 select-none font-display font-semibold tracking-[-0.05em] leading-[0.85] text-[13.5vw] md:text-[11.5vw] xl:text-[10.4rem] whitespace-nowrap text-gradient opacity-90"
        >
          Appmatix
        </div>

        <div className="mt-10 pt-6 border-t hairline flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Appmatix Solutions. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground tracking-wider uppercase">
            Built with care · Engineered to scale
          </p>
        </div>
      </div>
    </footer>
  );
}
