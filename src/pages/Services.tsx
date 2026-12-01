import { Link } from "react-router-dom";
import { AppWindow, ArrowRight, ScanSearch, Workflow, Wrench, type LucideIcon } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionLabel from "../components/SectionLabel";
import { usePageMeta } from "../lib/hooks";
import { servicesMeta } from "../lib/seo";
import { buttonPrimary } from "../lib/styles";

type Service = {
  /** Anchor for deep links, e.g. /services#technical-assessments */
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Optional mono line under the description. */
  detail?: { label: string; value: string };
};

const services: Service[] = [
  {
    id: "web-mobile-development",
    title: "Web & Mobile Development",
    icon: AppWindow,
    description:
      "I build applications end to end, including user interfaces, APIs, authentication, databases and deployment.",
    detail: {
      label: "Technologies",
      value: "React · Next.js · React Native · TypeScript · Node.js · NestJS · PostgreSQL",
    },
  },
  {
    id: "application-improvement",
    title: "Application Improvement & Stabilization",
    icon: Wrench,
    description:
      "I investigate production issues, improve reliability and performance, resolve integration problems, and strengthen existing applications.",
  },
  {
    id: "backend-systems",
    title: "Backend Systems & Integrations",
    icon: Workflow,
    description:
      "I develop APIs, payment workflows, database systems, asynchronous processing and third-party integrations, with a focus on correctness, maintainability, security-sensitive workflows and production reliability.",
  },
  {
    id: "technical-assessments",
    title: "Technical Assessments",
    icon: ScanSearch,
    description:
      "I review application architecture, code quality, security-sensitive components, integrations and production-readiness risks.",
    detail: {
      label: "Deliverable",
      value: "A prioritized technical findings report and recommended remediation plan, under an agreed scope.",
    },
  },
];

const steps = [
  {
    title: "Discussion",
    text: "We start with a conversation about what you're building, your requirements and the support you need.",
  },
  {
    title: "Defined scope",
    text: "Together we agree what will be delivered, how the work will be approached and what success looks like.",
  },
  {
    title: "Commercial agreement",
    text: "Work begins once the scope and commercial terms are agreed in writing.",
  },
];

const number = (i: number) => String(i + 1).padStart(2, "0");

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const Icon = service.icon;
  return (
    <article id={service.id} className="flex h-full flex-col rounded-2xl border border-line bg-white/[0.02] p-6 transition-colors duration-300 hover:border-line-strong hover:bg-white/[0.035] sm:p-8">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-line-strong bg-gradient-to-b from-white/10 to-white/[0.02] text-white">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <span className="font-mono text-xs text-subtle">{number(index)}</span>
      </div>
      <h2 className="mt-6 font-display text-3xl leading-[1.05] tracking-[-0.01em] text-white sm:text-[2.1rem]">
        {service.title}
      </h2>
      <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">{service.description}</p>
      {service.detail && (
        <div className="mt-auto pt-6">
          <p className="border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.15em] text-subtle">
            {service.detail.label}
          </p>
          <p className="mt-2 font-mono text-xs leading-relaxed text-fg/80">{service.detail.value}</p>
        </div>
      )}
    </article>
  );
}

export default function Services() {
  usePageMeta(servicesMeta);

  return (
    <>
      {/* Intro */}
      <section className="relative pb-16 pt-32 sm:pb-20 sm:pt-40">
        <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[620px]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <SectionLabel as="p">Services</SectionLabel>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mt-6 max-w-4xl pb-2 font-display text-[3rem] leading-[0.95] tracking-[-0.015em] text-gradient sm:text-[4rem] lg:text-[4.75rem]">
              Software Engineering Services
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              I work with founders and teams to build, improve and maintain web and mobile applications, from early
              product development to complex backend systems and integrations.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section aria-label="Services offered" className="relative pb-24 sm:pb-32">
        <ul className="mx-auto grid max-w-6xl gap-6 px-5 sm:gap-8 sm:px-8 md:grid-cols-2">
          {services.map((service, i) => (
            <li key={service.title}>
              <Reveal delay={(i % 2) * 100} className="h-full">
                <ServiceCard service={service} index={i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* How engagements work */}
      <section className="relative pb-24 sm:pb-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <SectionLabel>How engagements work</SectionLabel>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Every project begins with a discussion of your requirements, followed by a defined scope and a commercial
              agreement.
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="bg-canvas p-6 sm:p-8">
                <Reveal delay={i * 100}>
                  <span className="font-mono text-xs text-subtle">{number(i)}</span>
                  <h3 className="mt-4 text-lg font-medium text-white">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-subtle">
              Where a project needs more capacity or specialist skills than a single engineer, the team and
              responsibilities are agreed as part of the scope.
            </p>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="relative pb-24 sm:pb-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-16 text-center shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] sm:px-12 sm:py-20">
              <div className="beam pointer-events-none absolute inset-x-0 top-0 h-full opacity-80" />
              <div className="relative">
                <h2 className="mx-auto max-w-2xl pb-2 font-display text-[2.5rem] leading-[1] tracking-[-0.015em] text-gradient sm:text-[3.5rem]">
                  Have a project in mind?
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
                  Tell me what you're building, the challenges you're facing, and the engineering support you need.
                </p>
                <Link to="/#contact" className={`${buttonPrimary} mt-9`}>
                  Discuss your project
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
