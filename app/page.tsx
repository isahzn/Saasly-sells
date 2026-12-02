import CueRail from "@/components/call/CueRail";
import Transcript from "@/components/call/Transcript";
import TransportBar from "@/components/call/TransportBar";
import { cues, transcript } from "@/lib/fixtures";

export default function CallRoomPage() {
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_380px]">
      <section aria-label="Live call" className="flex min-h-0 flex-col">
        <div className="flex shrink-0 items-center justify-between px-8 pb-3 pt-6">
          <h1 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Transcript
          </h1>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Demo
          </span>
        </div>

        <Transcript rows={transcript} />
        <TransportBar />
      </section>

      <CueRail cues={cues} />
    </div>
  );
}
