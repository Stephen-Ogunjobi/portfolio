import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import Reveal from "../components/Reveal";
import SectionLabel from "../components/SectionLabel";
import { projects, type Project } from "../lib/projects";
import { buttonSecondary } from "../lib/styles";

const featured = projects.filter((p) => p.featured);
const rest = projects.filter((p) => !p.featured);

const number = (i: number) => String(i + 1).padStart(2, "0");
const domain = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** Title link that stretches over the whole card, so any click opens the live site. */
function CardTitle({ project, rounded }: { project: Project; rounded: string }) {
  return (
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`after:absolute after:inset-0 after:z-0 ${rounded} focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent/60`}
    >
      {project.title}
    </a>
  );
}

function TechLine({ technologies }: { technologies: string[] }) {
  return (
    <p className="font-mono text-xs leading-relaxed text-subtle">
      {technologies.join(" · ")}
    </p>
  );
}

function Description({ project, className }: { project: Project; className: string }) {
  return (
    <div className={`space-y-3 leading-relaxed text-muted ${className}`}>
      {project.description.map((d) => (
        <p key={d}>{d}</p>
      ))}
    </div>
  );
}

/** A dark browser window around a capture of the live site. Dimmed until the card is hovered. */
function BrowserFrame({ project }: { project: Project }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0e0e10] shadow-[0_40px_80px_-24px_rgb(0_0_0/0.9)]">
      <div className="flex h-8 items-center gap-1.5 border-b border-white/[0.06] px-3">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="mx-auto rounded-md bg-white/[0.05] px-3 py-0.5 font-mono text-[10px] text-subtle">
          {domain(project.liveUrl)}
        </span>
        <span className="w-[30px]" />
      </div>
      <img
        src={project.image}
        alt={`${project.title} website`}
        width={1600}
        height={900}
        loading="lazy"
        decoding="async"
        className="block aspect-video w-full object-cover object-top brightness-[0.6] saturate-[0.55] transition-[filter,transform] duration-700 ease-out group-hover:scale-[1.015] group-hover:brightness-100 group-hover:saturate-100"
      />
    </div>
  );
}

function FeaturedCard({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  return (
    <article className={`group relative grid overflow-hidden rounded-3xl border border-line bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] transition-colors duration-300 hover:border-line-strong ${
        flip ? "lg:grid-cols-[1fr_1.3fr]" : "lg:grid-cols-[1.3fr_1fr]"
      }`}>
      {/* Text leads: ~60% of the card, and it sets the card's height */}
      <div className={`flex flex-col justify-center p-7 sm:p-10 lg:py-14 ${flip ? "lg:order-2" : ""}`}>
        <span className="font-mono text-xs text-subtle">{number(index)}</span>
        <h3 className="mt-4 font-display text-4xl leading-none tracking-[-0.01em] text-white sm:text-[2.75rem]">
          <CardTitle project={project} rounded="after:rounded-3xl" />
        </h3>
        <p className="mt-3 text-base leading-snug text-fg/80">{project.subtitle}</p>
        <Description project={project} className="mt-5" />
        <div className="mt-6">
          <TechLine technologies={project.technologies} />
        </div>
        <div className="relative z-10 mt-8 flex flex-wrap gap-3">
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
            Live Demo
            <ArrowUpRight className="h-4 w-4 text-muted" />
          </a>
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
              <FaGithub className="h-4 w-4" />
              View Code
            </a>
          )}
        </div>
      </div>

      {/* Window bleeds off the card's outer edge; on phones it's a short strip on top */}
      <div className={`pointer-events-none relative -order-1 h-52 overflow-hidden sm:h-72 lg:h-auto ${flip ? "lg:order-1" : "lg:order-none"}`}>
        <div
          className={`absolute inset-x-5 top-5 sm:inset-x-8 sm:top-8 lg:inset-x-auto lg:left-10 lg:top-14 ${
            project.shortBleed ? "lg:w-[110%]" : "lg:w-[125%]"
          }`}
        >
          <BrowserFrame project={project} />
        </div>
        {/* When the window sits on the left, fade its cut edge into the text */}
        {flip && (
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 bg-gradient-to-l from-surface to-transparent lg:block" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-surface to-transparent" />
      </div>
    </article>
  );
}

function Logo({ project }: { project: Project }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line-strong bg-gradient-to-b from-white/10 to-white/[0.02] font-mono text-sm font-medium text-white">
      {project.logo ? (
        <img src={project.logo} alt="" width={40} height={40} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        project.title[0]
      )}
    </span>
  );
}

function GridCard({ project, index }: { project: Project; index: number }) {
  const links = [{ label: "Live Demo", url: project.liveUrl }, ...(project.extraLinks ?? [])];
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-white/[0.02] p-6 transition-colors duration-300 hover:border-line-strong hover:bg-white/[0.035] sm:p-7">
      <div className="flex items-center justify-between">
        <Logo project={project} />
        <span className="font-mono text-xs text-subtle">{number(index)}</span>
      </div>
      <h3 className="mt-6 font-display text-3xl leading-none tracking-[-0.01em] text-white">
        <CardTitle project={project} rounded="after:rounded-2xl" />
      </h3>
      <p className="mt-2.5 text-sm leading-snug text-fg/80">{project.subtitle}</p>
      <Description project={project} className="mt-4 text-[15px]" />

      <div className="mt-auto pt-6">
        <TechLine technologies={project.technologies} />
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-fg transition-colors hover:text-white"
            >
              {l.label}
              <ArrowUpRight className="h-3.5 w-3.5 text-subtle" />
            </a>
          ))}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} on GitHub`}
              className="ml-auto inline-flex items-center gap-1.5 text-muted transition-colors hover:text-white"
            >
              <FaGithub className="h-4 w-4" />
              Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionLabel>Projects</SectionLabel>
        </Reveal>
        <Reveal delay={100}>
          <p className="mt-8 max-w-3xl pb-1 font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-gradient sm:text-5xl">
            A selection of projects I've built or contributed to
          </p>
        </Reveal>

        <div className="mt-14 space-y-6 sm:space-y-8">
          {featured.map((project, i) => (
            <Reveal key={project.title}>
              <FeaturedCard project={project} index={i} />
            </Reveal>
          ))}
        </div>

        <ul className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 md:grid-cols-2">
          {rest.map((project, i) => (
            <li key={project.title}>
              <Reveal delay={(i % 2) * 100} className="h-full">
                <GridCard project={project} index={featured.length + i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
