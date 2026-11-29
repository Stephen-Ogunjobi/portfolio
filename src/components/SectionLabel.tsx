import type { ReactNode } from "react";

/** Small mono eyebrow used as each section's heading. */
export default function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
      <span className="h-px w-6 bg-line-strong" />
      {children}
    </h2>
  );
}
