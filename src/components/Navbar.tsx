import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import logo from "@/assets/logo.png";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/smooth-scroll";
import { Magnetic } from "./fx/Motion";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  // Compact on scroll; slide away while scrolling down, return when scrolling up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) setHidden(y > last && y > 400);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  // Freeze page scroll while the mobile menu is open.
  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
  }, [open]);

  useGSAP(
    () => {
      if (!open || !menuRef.current || prefersReducedMotion()) return;
      gsap.from(menuRef.current.querySelectorAll("[data-menu-item]"), {
        yPercent: 110,
        duration: 1,
        stagger: 0.06,
        ease: "expo.out",
      });
    },
    { dependencies: [open], scope: menuRef },
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
        hidden && !open ? "-translate-y-full" : ""
      }`}
    >
      <div
        className={`transition-all duration-500 ${
          scrolled || open
            ? "bg-background/70 backdrop-blur-xl border-b border-white/[0.06]"
            : "border-b border-transparent"
        }`}
      >
        <nav className="shell flex items-center justify-between h-[72px]">
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
            aria-label="Appmatix Solutions — home"
          >
            <span className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-primary/15 to-secondary/10 ring-1 ring-primary/20 transition-all duration-500 group-hover:ring-primary/50 group-hover:shadow-[0_0_24px_-4px_oklch(0.7_0.16_232/0.6)]">
              <img
                src={logo}
                alt=""
                className="relative h-7 w-7 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[8deg] drop-shadow-[0_0_8px_oklch(0.7_0.16_232/0.4)]"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[1.3rem] font-display font-semibold tracking-tight">
                Appmatix Solutions
              </span>
              <span className="mt-1 text-[0.6rem] font-mono uppercase tracking-[0.18em] text-muted-foreground/70 hidden sm:block">
                Software Solutions
              </span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: l.to === "/" }}
                className="relative py-2 text-[0.92rem] text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-primary after:origin-left after:scale-x-0 after:transition-transform after:duration-500 hover:after:scale-x-100 data-[status=active]:after:scale-x-100"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <Magnetic className="hidden md:inline-block" strength={0.25}>
            <Link
              to="/contact"
              className="group inline-flex items-center gap-1.5 bg-primary text-primary-foreground rounded-full pl-5 pr-4 py-2.5 text-sm font-semibold transition-shadow hover:shadow-[var(--shadow-glow)]"
            >
              Start a project
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          </Magnetic>

          <button
            className="md:hidden relative h-11 w-11 -mr-2 flex items-center justify-center text-foreground"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <span
              className={`absolute h-px w-6 bg-current transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`}
            />
            <span
              className={`absolute h-px w-6 bg-current transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`}
            />
          </button>
        </nav>
      </div>

      {open && (
        <div
          ref={menuRef}
          className="md:hidden fixed inset-0 top-[72px] bg-background/95 backdrop-blur-xl flex flex-col justify-between shell pb-10 pt-8"
        >
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.to} className="overflow-hidden">
                <Link
                  to={l.to}
                  data-menu-item
                  activeOptions={{ exact: l.to === "/" }}
                  className="block py-2 text-5xl font-display font-semibold tracking-tight text-foreground/60 data-[status=active]:text-foreground"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden">
            <Link
              to="/contact"
              data-menu-item
              className="flex items-center justify-center gap-1.5 bg-primary text-primary-foreground rounded-full px-5 py-4 font-semibold"
            >
              Start a project <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
