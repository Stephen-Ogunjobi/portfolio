import { Outlet, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useActiveSection, useScrolledPast } from "../lib/hooks";
import { navLinks } from "../lib/site";

/**
 * The full name only appears once the hero's "Hi, I'm Stephen" greeting has
 * scrolled away, so the name is never on screen twice.
 */
function Wordmark() {
  const { pathname } = useLocation();
  const showName = useScrolledPast("hero-greeting", 64, pathname);

  return (
    <a href="/#home" aria-label="Stephen Ogunjobi — home" className="group flex items-center gap-2.5">
      <span className="grid h-7 w-7 place-items-center rounded-md border border-line-strong bg-gradient-to-b from-white/15 to-white/[0.02] font-mono text-[11px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]">
        SO
      </span>
      <span
        aria-hidden="true"
        className={`text-sm font-medium tracking-tight text-fg transition-[opacity,transform,filter] duration-500 ease-out group-hover:text-white motion-reduce:transition-none ${
          showName ? "translate-x-0 opacity-100 blur-0" : "-translate-x-1.5 opacity-0 blur-[3px]"
        }`}
      >
        Stephen Ogunjobi
      </span>
    </a>
  );
}

function Header() {
  const active = useActiveSection(navLinks.map((l) => l.sectionId));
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
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? "border-line bg-black/70 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Wordmark />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.sectionId}
              href={`/#${link.sectionId}`}
              aria-current={active === link.sectionId ? "true" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                active === link.sectionId
                  ? "text-white"
                  : "text-muted hover:text-white"
              }`}
            >
              {link.name}
            </a>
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
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="border-t border-line px-5 pb-6 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.sectionId}
              href={`/#${link.sectionId}`}
              onClick={() => setOpen(false)}
              className={`flex items-center justify-between border-b border-line py-4 text-base ${
                active === link.sectionId ? "text-white" : "text-muted"
              }`}
            >
              {link.name}
              <ArrowUpRight className="h-4 w-4 text-subtle" />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

export default function AppLayout() {
  return (
    <div className="min-h-screen overflow-x-clip bg-canvas font-sans text-fg">
      <Header />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
