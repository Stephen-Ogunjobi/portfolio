import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Reveal from "../components/Reveal";
import ScrollWords from "../components/ScrollWords";

const results = [
  { value: "40%", label: "more website visitors in two months", up: true },
  { value: "15%", label: "more online sales in two months", up: true },
  { value: "30%+", label: "fewer failed payment transactions", up: false },
];

export default function About() {
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            <span className="h-px w-6 bg-line-strong" />
            About Me
          </h2>
        </Reveal>

        <ScrollWords
          className="mt-8 max-w-4xl font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] sm:text-5xl lg:text-[3.5rem]"
          text="I discovered coding by trying to fix a real problem and realized I could build solutions instead of waiting for them."
        />

        <div className="mt-14 max-w-2xl space-y-6 text-lg leading-relaxed text-muted">
          <Reveal>
            <p>
              I’ve worked across fintech, edtech, healthtech, creator tech and
              AI-driven SaaS, from consumer apps to enterprise B2B platforms
              used by banks and large organizations. I care about results people
              can see: rebuilding a company’s website grew its visitors by 40%
              and its online sales by 15% in two months, and reworking a payment
              system cut failed transactions by more than 30%. I especially
              enjoy working with startup founders, helping turn an early idea
              into a real product people can sign up for, use and pay for, built
              to keep working quietly behind the scenes.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <p>
              I work across the full stack: React, Next.js, React Native and
              TypeScript on the frontend; Node.js, NestJS and Express on the
              backend; PostgreSQL, Supabase, MongoDB and Redis for data; AWS and
              Docker to ship it. But the stack is secondary. What I actually
              care about is whether the thing works, scales, and makes sense to
              the person using it.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <p>Outside of engineering, you'll find me reading or in the kitchen.</p>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {results.map(({ value, label, up }) => {
              const Arrow = up ? ArrowUpRight : ArrowDownRight;
              return (
                <li
                  key={label}
                  className="relative bg-canvas p-7 transition-colors hover:bg-surface sm:p-8"
                >
                  <Arrow className="absolute right-6 top-6 h-4 w-4 text-accent" aria-hidden="true" />
                  <p className="font-display text-6xl leading-none text-gradient sm:text-7xl">
                    {value}
                  </p>
                  <p className="mt-4 max-w-[16rem] text-sm leading-relaxed text-muted">
                    {label}
                  </p>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
