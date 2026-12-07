type Props = {
  label: string;
  rms: number;
  peak: number;
  clipped: number;
};

export function Meter({ label, rms, peak, clipped }: Props) {
  const level = Math.min(1, Math.sqrt(Math.max(0, rms) / 0.2));
  const peakPosition = Math.min(1, Math.sqrt(Math.max(0, peak) / 0.2));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[12px] text-text/80">{label}</span>
        <span
          className={`font-mono text-[10px] tabular-nums ${
            clipped > 0 ? "text-accent" : "text-faint"
          }`}
        >
          {clipped > 0 ? "clip" : Math.round(level * 100)}
        </span>
      </div>
      <div className="relative mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-text/85 transition-[width] duration-75"
          style={{ width: `${level * 100}%` }}
        />
        <div
          className="absolute -top-1 h-3 w-px bg-accent"
          style={{ left: `calc(${peakPosition * 100}% - 1px)` }}
        />
      </div>
    </div>
  );
}
