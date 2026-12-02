import type { CSSProperties } from "react";
import type { Cue } from "@/lib/fixtures";

export default function CueRail({ cues }: { cues: Cue[] }) {
  return (
    <aside
      aria-label="What to say"
      className="flex min-h-0 flex-col border-l border-line"
    >
      <div className="shrink-0 border-b border-line px-7 pb-3 pt-6">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          What to say
        </h2>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-6 pb-6 pt-4">
        {cues.map((cue, index) => (
          <section
            key={cue.label}
            style={{ "--delay": `${120 + index * 70}ms` } as CSSProperties}
            className="cue-pop rounded-xl bg-surface px-4 py-4"
          >
            <h3 className="font-mono text-[10.5px] uppercase leading-none tracking-[0.14em] text-muted">
              {cue.label}
            </h3>
            <p className="mt-2.5 text-[22px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">
              &ldquo;{cue.line}&rdquo;
            </p>
          </section>
        ))}
      </div>

      <div className="shrink-0 border-t border-line px-7 py-4">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
          Prototype · scripted cues
        </p>
      </div>
    </aside>
  );
}
