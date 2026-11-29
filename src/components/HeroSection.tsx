import { Component, lazy, Suspense, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import { socials } from "../lib/site";
import { buttonPrimary } from "../lib/styles";

// three.js is only downloaded once the page has rendered
const HeroCube = lazy(() => import("./cube/HeroCube"));

/** If WebGL is unavailable, quietly show nothing instead of crashing the page. */
class CubeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// To restore LinkedIn, add it to `socials` in lib/site.ts and to this list.
const heroSocials = [socials.github, socials.email, socials.tiktok];

export default function HeroSection() {
  return (
    <section id="home" className="relative pb-20 pt-28 sm:pt-36 lg:flex lg:min-h-screen lg:items-center lg:pb-24 lg:pt-24">
      <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[760px]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-6">
        {/* Copy */}
        <div className="flex flex-col items-start">
          <Reveal>
            <span id="hero-greeting" className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.03] py-1 pl-2.5 pr-3.5 text-sm text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgb(255_255_255/0.6)] animate-breathe" />
              Hi, I'm Stephen
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="mt-6 pb-2 font-display text-[3.25rem] leading-[0.95] tracking-[-0.015em] text-gradient sm:text-[4.25rem] lg:text-[4.75rem]">
              Full-Stack
              <br />
              Engineer
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted lg:hidden">
              Building complete web solutions from frontend to backend, creating
              seamless full-stack applications with modern technologies and AI
              integration
            </p>
            <p className="mt-6 hidden max-w-md text-lg leading-relaxed text-muted lg:block">
              I build and design production grade software from system
              architecture and data modeling to deployed user experience that
              people actually pay for.
            </p>
          </Reveal>

          <Reveal delay={300} className="mt-9">
            <a href="#contact" className={buttonPrimary}>
              Let's work together
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </Reveal>

          <Reveal delay={400} className="-ml-2.5 mt-6 flex items-center gap-1">
            {heroSocials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="grid h-10 w-10 place-items-center rounded-full text-subtle transition-colors hover:text-white"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              );
            })}
          </Reveal>
        </div>

        {/* Cube */}
        <Reveal delay={250} className="relative mx-auto aspect-square w-full max-w-[380px] sm:max-w-[480px] lg:max-w-none">
          <div className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.09),transparent)] blur-2xl" />
          <CubeBoundary>
            <Suspense fallback={null}>
              <HeroCube />
            </Suspense>
          </CubeBoundary>
        </Reveal>
      </div>
    </section>
  );
}
