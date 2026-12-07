import type { AudioSettings, SavedTestSummary } from "@/lib/types";
import type { MeterSnapshot } from "@/lib/audio/engine";
import type { TranscriptionStatus } from "@/lib/transcription/types";
import { Button } from "./Button";
import { InputPanel, type InputState } from "./InputPanel";

const CONSENT_LINE = "Before we start — I'm testing an assistant that helps me take better notes on calls, and I'd like to record this one for that. Is that alright with you? If not, no problem at all, I'll take notes by hand.";

type Props = {
  prospect: string;
  company: string;
  offer: string;
  onProspect: (value: string) => void;
  onCompany: (value: string) => void;
  onOffer: (value: string) => void;
  consentAck: boolean;
  onConsentAck: (value: boolean) => void;
  devices: MediaDeviceInfo[];
  selectedId: string;
  onSelect: (deviceId: string) => void;
  inputState: InputState;
  inputError: string;
  onCheck: () => void;
  settings: AudioSettings | null;
  meter: MeterSnapshot | null;
  defaultDeviceId: string | null;
  speechOk: boolean | null;
  transcription: TranscriptionStatus | null;
  routingNotes: string;
  onRoutingNotes: (value: string) => void;
  onStart: () => void;
  saved: SavedTestSummary[];
  onOpenSaved: (id: string) => void;
  onClearSaved: () => void;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function ReadyItem({
  label,
  value,
  done,
}: {
  label: string;
  value: string;
  done: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        className={`font-mono text-[10px] leading-4 ${done ? "text-accent" : "text-faint"}`}
        aria-hidden
      >
        {done ? "✓" : "·"}
      </span>
      <span className={`text-[12px] ${done ? "text-text/85" : "text-muted"}`}>
        {label}
      </span>
      <span className="hidden font-mono text-[10px] text-faint sm:inline">
        {value}
      </span>
    </span>
  );
}

export function SetupScreen({
  prospect,
  company,
  offer,
  onProspect,
  onCompany,
  onOffer,
  consentAck,
  onConsentAck,
  devices,
  selectedId,
  onSelect,
  inputState,
  inputError,
  onCheck,
  settings,
  meter,
  defaultDeviceId,
  speechOk,
  transcription,
  routingNotes,
  onRoutingNotes,
  onStart,
  saved,
  onOpenSaved,
  onClearSaved,
}: Props) {
  const checks = [settings !== null, consentAck, transcription !== null];
  const ready = checks.every(Boolean);
  const missingCount = checks.filter((check) => !check).length;
  const transcriptionMode = transcription === null
    ? "checking"
    : transcription.available
      ? "server"
      : "browser";
  const transcriptionLabel = transcription?.label ?? "Checking";
  const transcriptDetail = transcription?.detail
    ?? "Checking the local transcription route.";
  const channels = settings
    ? settings.channelCount === 2
      ? "Stereo"
      : "Mono"
    : "Not open";

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
        <div>
          <h1 className="text-[clamp(2.75rem,5.4vw,4.25rem)] font-medium leading-[0.95] tracking-[-0.05em]">
            Record a call.
          </h1>
          <p className="mt-4 max-w-lg text-pretty text-[15px] leading-7 text-muted">
            Both sides of the line, one honest transcript. Check the route, ask
            for consent, and start.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <dt className="meta">Transcription</dt>
            <dd className="mt-1.5 flex items-center gap-2 text-[13px] text-text/85">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  transcription?.available
                    ? "bg-accent"
                    : transcription
                      ? "bg-white/50"
                      : "bg-white/25"
                }`}
                aria-hidden
              />
              {transcriptionLabel}
            </dd>
          </div>
          <div>
            <dt className="meta">Input</dt>
            <dd className="mt-1.5 text-[13px] text-text/85">{channels}</dd>
          </div>
        </dl>
      </div>

      <section className="mt-9 overflow-hidden rounded-xl border border-line bg-panel">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          <div className="p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-medium">Session</h2>
              <span className="meta">Optional</span>
            </div>
            <p className="mt-1 text-xs leading-5 text-faint">
              Labels the recording and the report. Nothing is sent anywhere yet.
            </p>

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prospect" className="mb-2 block text-[13px] text-muted">
                    Prospect
                  </label>
                  <input
                    id="prospect"
                    className="field"
                    placeholder="Name"
                    value={prospect}
                    onChange={(event) => onProspect(event.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label htmlFor="company" className="mb-2 block text-[13px] text-muted">
                    Company
                  </label>
                  <input
                    id="company"
                    className="field"
                    placeholder="Acme Inc."
                    value={company}
                    onChange={(event) => onCompany(event.target.value)}
                    autoComplete="off"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="offer" className="mb-2 block text-[13px] text-muted">
                  Offer
                </label>
                <input
                  id="offer"
                  className="field"
                  placeholder="What are you selling?"
                  value={offer}
                  onChange={(event) => onOffer(event.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="mt-8 border-t border-line-soft pt-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[15px] font-medium">Consent</h2>
                <span className="meta">Required</span>
              </div>
              <blockquote className="mt-3 max-w-xl text-[13px] leading-6 text-muted">
                “{CONSENT_LINE}”
              </blockquote>
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  checked={consentAck}
                  onChange={(event) => onConsentAck(event.target.checked)}
                />
                <span>I will ask before recording and stop if they decline.</span>
              </label>
            </div>
          </div>

          <div className="border-t border-line lg:border-l lg:border-t-0">
            <InputPanel
              devices={devices}
              selectedId={selectedId}
              onSelect={onSelect}
              state={inputState}
              error={inputError}
              onCheck={onCheck}
              settings={settings}
              meter={meter}
              defaultDeviceId={defaultDeviceId}
              speechOk={speechOk}
              transcriptionMode={transcriptionMode}
              routingNotes={routingNotes}
              onRoutingNotes={onRoutingNotes}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-line bg-[#090909] px-6 py-4 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <ReadyItem
              label="Input"
              value={settings ? channels.toLowerCase() : "not open"}
              done={settings !== null}
            />
            <ReadyItem
              label="Consent"
              value={consentAck ? "acknowledged" : "needed"}
              done={consentAck}
            />
            <ReadyItem
              label="Transcript"
              value={transcription ? "ready" : "checking"}
              done={transcription !== null}
            />
          </div>
          <div className="flex items-center gap-4 sm:ml-auto">
            <p className="hidden max-w-[220px] text-right text-[11px] leading-4 text-faint md:block">
              {ready
                ? "The consent ask is the first thing on the next screen."
                : `${missingCount} check${missingCount === 1 ? "" : "s"} left before you can start.`}
            </p>
            <Button
              onClick={onStart}
              disabled={!ready}
              className="min-h-12 px-6 text-[12px]"
            >
              Start recording
            </Button>
          </div>
        </div>
      </section>

      <p className="mt-3 truncate font-mono text-[10px] tracking-[0.04em] text-faint">
        {transcriptDetail}
      </p>

      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
          <h2 className="text-[15px] font-medium">
            Recent recordings
            {saved.length > 0 ? (
              <span className="ml-2 font-mono text-[10px] font-normal text-faint">
                {saved.length}
              </span>
            ) : null}
          </h2>
          {saved.length > 0 ? (
            <button
              type="button"
              onClick={onClearSaved}
              className="cursor-pointer font-mono text-[10px] tracking-[0.04em] text-faint transition-colors hover:text-text"
            >
              Clear saved
            </button>
          ) : (
            <span className="meta">None yet</span>
          )}
        </div>

        {saved.length === 0 ? (
          <p className="py-6 text-xs leading-5 text-faint">
            No saved recordings yet. A finished test appears here with its report.
          </p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {saved.map((test) => (
              <li
                key={test.id}
                className="grid gap-3 py-4 md:grid-cols-[88px_minmax(0,1fr)_auto] md:items-center"
              >
                <p className="font-mono text-[10px] tabular-nums text-faint">
                  {formatDate(test.startedAt)}
                </p>
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-text/90">{test.deviceLabel}</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.04em] text-faint">
                    {formatDuration(test.durationSec)}
                    <span className="mx-2 text-line">/</span>
                    {test.verdict.replace("_", " ")}
                  </p>
                </div>
                <Button variant="ghost" onClick={() => onOpenSaved(test.id)}>
                  View report
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 rounded-lg border border-line-soft bg-black/30 px-4 py-3">
          <p className="meta">Audio</p>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-faint">
            Audio stays in memory. Chunks go to the transcription provider while
            the test runs; saved tests keep the report, not the audio.
          </p>
        </div>
      </section>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-4">
        <p className="font-mono text-[10px] tracking-[0.04em] text-faint">
          No recording without consent. No publishing without a written release.
        </p>
      </footer>
    </div>
  );
}
