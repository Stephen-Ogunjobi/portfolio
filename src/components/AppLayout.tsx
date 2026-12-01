import { Link, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useActiveSection, useScrolledPast } from "../lib/hooks";
import { navLinks as allNavLinks, type NavLink } from "../lib/site";
import { hasArticles } from "../lib/articles";

function Badge() {
  return (
    <span className="grid h-7 w-7 place-items-center rounded-md border border-line-strong bg-gradient-to-b from-white/15 to-white/[0.02] font-mono text-[11px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]">
      SO
    </span>
  );
}

/**
 * The full name only appears once the hero's "Hi, I'm Stephen" greeting has
 * scrolled away, so the name is never on screen twice.
 */
function Wordmark() {
  const { pathname } = useLocation();
  const showName = useScrolledPast("hero-greeting", 64, pathname);

  return (
    <Link to="/#home" aria-label="Stephen Ogunjobi — home" className="group flex items-center gap-2.5">
      <Badge />
      <span
        aria-hidden="true"
        className={`text-sm font-medium tracking-tight text-fg transition-[opacity,transform,filter] duration-500 ease-out group-hover:text-white motion-reduce:transition-none ${
          showName ? "translate-x-0 opacity-100 blur-0" : "-translate-x-1.5 opacity-0 blur-[3px]"
        }`}
      >
        Stephen Ogunjobi
      </span>
    </Link>
  );
}

// Articles only appears in the nav once at least one article is published
const navLinks = allNavLinks.filter((l) => l.to !== "/articles" || hasArticles);
const sectionIds = navLinks.flatMap((l) => (l.sectionId ? [l.sectionId] : []));

function Header() {
  const { pathname } = useLocation();
  const activeSection = useActiveSection(sectionIds, pathname);
  // Section links are only "current" on the homepage; page links match their route
  const isActive = (link: NavLink) =>
    link.sectionId ? pathname === "/" && activeSection === link.sectionId : pathname.startsWith(link.to);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu if the viewport grows past the breakpoint
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const onChange = () => mql.matches && setOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open
          ? "border-line bg-black/70 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Wordmark />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={isActive(link) ? (link.sectionId ? "true" : "page") : undefined}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                isActive(link) ? "text-white" : "text-muted hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="grid h-9 w-9 place-items-center rounded-full border border-line text-fg transition-colors hover:border-line-strong md:hidden"
        >
          {/* Icons cross-fade and rotate into each other */}
          <span className="relative h-4 w-4">
            <Menu
              className={`absolute inset-0 h-4 w-4 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                open ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
            />
            <X
              className={`absolute inset-0 h-4 w-4 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
              }`}
            />
          </span>
        </button>
      </div>

      {/* Slides open (height 0 → auto via grid rows); links fade down one after another */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none md:hidden ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <nav className="border-t border-line px-5 pb-6">
            {navLinks.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={isActive(link) ? (link.sectionId ? "true" : "page") : undefined}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
                className={`flex items-center justify-between border-b border-line py-4 text-base transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                  isActive(link) ? "text-white" : "text-muted"
                } ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
              >
                {link.name}
                <ArrowUpRight className="h-4 w-4 text-subtle" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl justify-center px-5 py-10 sm:px-8">
        <div className="flex items-center gap-3">
          <Badge />
          <p className="text-sm text-subtle" suppressHydrationWarning>
            © {new Date().getFullYear()} Stephen Ogunjobi
          </p>
          <span className="h-3.5 w-px bg-line-strong" aria-hidden="true" />
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0 })}
            className="group inline-flex items-center gap-1 text-sm text-subtle transition-colors hover:text-white"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default function AppLayout() {
  return (
    <div className="min-h-screen overflow-x-clip bg-canvas font-sans text-fg">
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      {/* New pages open at the top; "/#section" links scroll to that section */}
      <ScrollRestoration />
    </div>
  );
}
