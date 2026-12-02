const levels = [
  0.18, 0.32, 0.5, 0.72, 0.9, 0.62, 0.4, 0.28, 0.44, 0.66, 0.84, 0.55, 0.36,
  0.24, 0.38, 0.58, 0.76, 0.5, 0.3, 0.22, 0.34, 0.46, 0.28, 0.16,
];

export default function TransportBar() {
  return (
    <footer className="flex h-20 shrink-0 items-center gap-5 border-t border-line px-8">
      <span className="font-mono text-[11px] tabular-nums tracking-[0.08em] text-muted">
        01:22
      </span>

      <div className="flex h-6 items-center gap-[2px]" aria-hidden="true">
        {levels.map((level, index) => (
          <span
            key={index}
            className="w-[2px] rounded-[1px] bg-muted/45"
            style={{ height: `${Math.round(level * 22)}px` }}
          />
        ))}
      </div>

      <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
        Idle
      </span>

      <div className="ml-auto flex items-center gap-2.5">
        <button
          type="button"
          className="record-button flex h-[52px] items-center gap-2.5 rounded-[10px] bg-accent px-7 text-[15px] font-semibold text-black transition-transform hover:-translate-y-0.5 hover:bg-accent/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span aria-hidden="true" className="record-dot h-2 w-2 rounded-full bg-black" />
          Record
        </button>
        <button
          type="button"
          className="h-11 rounded-lg border border-line px-5 text-[13.5px] text-ink transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Play last
        </button>
      </div>
    </footer>
  );
}
