export default function AudioTestPage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[560px] px-8 pt-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          Audio test
        </p>
        <h1 className="mt-4 text-[24px] font-medium leading-[1.25] tracking-[-0.015em]">
          The bench comes next.
        </h1>
        <p className="mt-3 text-[15px] leading-[1.7] text-muted">
          Channels, level meters, the live transcript and the go/no-go report land here
          after the call room. It stays plain on purpose: this is an instrument, not a
          demo.
        </p>
      </div>
    </div>
  );
}
