import type { ReactNode } from "react";

/** Small mono eyebrow used as each section's heading (render as a <p> above a page <h1>). */
export default function SectionLabel({ children, as: Tag = "h2" }: { children: ReactNode; as?: "h2" | "p" }) {
  return (
    <Tag className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
      <span className="h-px w-6 bg-line-strong" />
      {children}
    </Tag>
  );
}
