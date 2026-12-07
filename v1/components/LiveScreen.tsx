"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import type { MeterSnapshot } from "@/lib/audio/engine";
import { clock } from "@/lib/format";
import { speakerLabel } from "@/lib/report";
import type { SpeechStatus } from "@/lib/speech";
import type {
  AudioSettings,
  ChannelMap,
  Moment,
  Speaker,
  TranscriptLine,
} from "@/lib/types";

const CONSENT_LINE = "Before we start — I'm testing an assistant that helps me take better notes on calls, and I'd like to record this one for that. Is that alright with you? If not, no problem at all, I'll take notes by hand.";

const STATUS_LABEL: Record<SpeechStatus, string> = {
  idle: "Idle",
  listening: "Transcribing",
  restarting: "Reconnecting",
  blocked: "Transcript blocked",
  offline: "Transcript offline",
  unsupported: "Transcript unavailable",
};

const SPEAKERS: Speaker[] = ["you", "them", "unlabeled"];
const TRACE_BARS = 56;

type RowProps = {
  line: TranscriptLine;
  onCycle: (id: string) => void;
  onFlag: (id: string) => void;
};

function LineRow({ line, onCycle, onFlag }: RowProps) {
  const tone = line.speaker === "you"
    ? "text-text"
    : line.speaker === "them"
      ? "text-muted"
      : "text-faint";

  return (
    <li className="group relative grid grid-cols-[46px_minmax(0,1fr)] gap-3 px-5 py-3.5 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-5 sm:px-8">
      <span className="pt-1 font-mono text-[10px] tabular-nums text-faint">
        {clock(line.at)}
      </span>
      <div className="min-w-0 pr-9">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <button
            type="button"
            onClick={() => onCycle(line.id)}
            aria-label={`Change speaker for the line at ${clock(line.at)}`}
            className={`cursor-pointer text-[11px] font-medium tracking-[0.02em] transition-colors hover:underline hover:underline-offset-4 ${tone}`}
          >
            {line.speaker === "unlabeled" ? "Speaker?" : speakerLabel(line.speaker)}
          </button>
          {line.confidence != null && line.confidence < 0.85 ? (
            <span className="meta">low confidence</span>
          ) : null}
          {line.mislabeled ? (
            <span className="meta text-muted">label flagged</span>
          ) : null}
        </div>
        <p className="mt-1 text-[17px] leading-[1.65] text-text/90">
          {line.text}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onFlag(line.id)}
        aria-pressed={line.mislabeled}
        aria-label={
          line.mislabeled
            ? "Unflag this speaker label"
            : "Flag this speaker label as wrong"
        }
        className={`line-flag absolute right-2 top-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/[0.05] ${
          line.mislabeled
            ? "text-text opacity-100"
            : "text-faint opacity-0 hover:text-text group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100"
        }`}
      >
        <svg
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          aria-hidden
        >
          <path d="M3.5 14V2.5" strokeLinecap="round" />
          <path d="M3.5 3h8l-1.6 2.6L11.5 8h-8" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  );
}

function Trace({
  label,
  level,
  clipped,
}: {
  label: string;
  level: number;
  clipped: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const samplesRef = useRef<number[]>([]);

  useEffect(() => {
    const samples = samplesRef.current;
    samples.push(level);
    if (samples.length > TRACE_BARS) {
      samples.shift();
    }

    const frame = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) {
        return;
      }

      const ratio = window.devicePixelRatio || 1;
      const pixelWidth = Math.floor(width * ratio);
      const pixelHeight = Math.floor(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      const context = canvas.getContext("2d");
      if (!context) {
        return;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      const gap = 2;
      const barWidth = Math.max(
        1,
        (width - gap * (TRACE_BARS - 1)) / TRACE_BARS,
      );
      const offset = TRACE_BARS - samples.length;

      for (let position = 0; position < TRACE_BARS; position += 1) {
        const index = position - offset;
        const value = index >= 0 ? samples[index] ?? 0 : 0;
        const empty = index < 0;
        const barHeight = empty ? 2 : Math.max(2, Math.round(value * height));
        const recent = position >= TRACE_BARS - 12;
        const hot =
          !empty
          && (value > 0.9 || (clipped && index === samples.length - 1));
        context.fillStyle = empty
          ? "rgba(244,244,242,0.06)"
          : hot
            ? "#5ff90b"
            : recent
              ? "rgba(244,244,242,0.70)"
              : "rgba(244,244,242,0.28)";
        context.fillRect(
          position * (barWidth + gap),
          height - barHeight,
          barWidth,
          barHeight,
        );
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [level, clipped]);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] text-text/80">{label}</span>
        <span
          className={`font-mono text-[10px] tabular-nums ${
            clipped ? "text-accent" : "text-faint"
          }`}
        >
          {clipped ? "clip" : Math.round(level * 100)}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="mt-2 h-9 w-full"
        aria-hidden
      />
    </div>
  );
}

function correlationText(value: number | null): string {
  if (value == null) {
    return "Waiting for both channels";
  }
  const finding = value > 0.92
    ? "dual-mono"
    : value < 0.4
      ? "separate"
      : "partly shared";
  return `${value.toFixed(2)} · ${finding}`;
}

function emptyMessage(status: SpeechStatus): string {
  if (status === "blocked") {
    return "Transcript is blocked. Allow microphone access for speech, or keep going as audio-only and use the notes.";
  }
  if (status === "unsupported") {
    return "This browser has no live transcript. Audio still records; use the notes and mark moments by hand.";
  }
  if (status === "offline") {
    return "Transcript is offline. It retries on its own. The audio is still recording.";
  }
  return "Waiting for the first words. If nothing appears, check the transcript status above.";
}

type Props = {
  prospect: string;
  company: string;
  elapsed: number;
  transcript: TranscriptLine[];
  interim: string;
  speechStatus: SpeechStatus;
  transcription: {
    label: string;
    model: string | null;
    pending: number;
    latencyMs: number | null;
    error: string | null;
  } | null;
  finishing: boolean;
  meter: MeterSnapshot | null;
  settings: AudioSettings | null;
  channelMap: ChannelMap;
  onChannelMap: (map: ChannelMap) => void;
  onCycleSpeaker: (id: string) => void;
  onToggleFlag: (id: string) => void;
  moments: Moment[];
  notes: string;
  onNotes: (value: string) => void;
  onMark: () => void;
  onEnd: () => void;
  disconnected: boolean;
  consentConfirmed: boolean;
  onConfirmConsent: () => void;
  onDiscard: () => void;
};

export function LiveScreen({
  prospect,
  company,
  elapsed,
  transcript,
  interim,
  speechStatus,
  transcription,
  finishing,
  meter,
  settings,
  channelMap,
  onChannelMap,
  onCycleSpeaker,
  onToggleFlag,
  moments,
  notes,
  onNotes,
  onMark,
  onEnd,
  disconnected,
  consentConfirmed,
  onConfirmConsent,
  onDiscard,
}: Props) {
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [pinned, setPinned] = useState(true);

  const firstLevel = meter
    ? Math.min(1, Math.sqrt(Math.max(meter.rms[0], 0) / 0.2))
    : 0;
  const secondLevel = meter
    ? Math.min(1, Math.sqrt(Math.max(meter.rms[1], 0) / 0.2))
    : 0;
  const transcriptLabel = transcription
    ? `${transcription.label}${
      transcription.latencyMs != null
        ? ` · ${(transcription.latencyMs / 1000).toFixed(1)}s`
        : ""
    }`
    : STATUS_LABEL[speechStatus];
  const correlation = meter?.correlation ?? null;
  const dualMono = correlation != null && correlation > 0.92;
  const flags = transcript.filter((line) => line.mislabeled).length;
  const stereo = settings?.channelCount === 2;
  const title = [prospect, company].filter(Boolean).join(" · ") || "Untitled call";
  const inputMeta = settings
    ? `${stereo ? "2 ch" : "1 ch"} · ${Math.round(settings.sampleRate / 1000)} kHz`
    : "No input";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "m"
        || event.metaKey
        || event.ctrlKey
        || event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target
        && (target.tagName === "INPUT"
          || target.tagName === "TEXTAREA"
          || target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      onMark();
      notesRef.current?.focus();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onMark]);

  useEffect(() => {
    const list = listRef.current;
    if (list && pinned) {
      list.scrollTop = list.scrollHeight;
    }
  }, [transcript.length, interim, pinned]);

  const mark = () => {
    onMark();
    notesRef.current?.focus();
  };

  const jumpToLatest = () => {
    setPinned(true);
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  };

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      <header className="shrink-0 border-b border-line">
        <div className="mx-auto flex w-full max-w-[1560px] flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3 sm:px-6">
          <Image
            src="/logo.png"
            alt=""
            width={26}
            height={26}
            className="rounded-[5px]"
          />
          <div className="min-w-0 flex-1 border-l border-line pl-3.5">
            <p className="truncate text-[13px] font-medium tracking-[-0.01em]">
              {title}
            </p>
            <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.04em] text-faint">
              {inputMeta}
              {consentConfirmed ? (
                <span className="hidden sm:inline"> · Consent confirmed</span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden items-center gap-2 sm:flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  finishing ? "bg-white/30" : "bg-accent"
                }`}
                aria-hidden
              />
              <span className="font-mono text-[10px] tracking-[0.04em] text-muted">
                {finishing ? "Finishing" : "Recording"}
              </span>
            </span>
            <span
              className="font-mono text-[24px] leading-none tabular-nums tracking-[-0.03em] sm:text-[26px]"
              aria-label="Elapsed time"
            >
              {clock(elapsed)}
            </span>
            <Button variant="secondary" onClick={onEnd} disabled={finishing}>
              {finishing ? (
                "Finishing"
              ) : (
                <>
                  <span className="sm:hidden">End</span>
                  <span className="hidden sm:inline">End recording</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {!consentConfirmed ? (
        <div className="shrink-0 border-b border-line bg-[#080808]">
          <div className="mx-auto flex w-full max-w-[1560px] flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-medium text-text">Consent before recording</p>
              <p className="mt-1.5 text-[13px] leading-6 text-muted">
                “{CONSENT_LINE}”
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="primary" onClick={onConfirmConsent}>
                They said yes
              </Button>
              <Button variant="ghost" onClick={onDiscard}>
                No, discard
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {disconnected ? (
        <div className="shrink-0 border-b border-line bg-white/[0.04] px-5 py-2.5 sm:px-6">
          <p className="mx-auto w-full max-w-[1560px] font-mono text-[10px] tracking-[0.04em] text-text">
            Input disconnected. End the recording and check the route.
          </p>
        </div>
      ) : null}

      <div className="mx-auto grid w-full max-w-[1560px] flex-1 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_372px]">
        <main className="flex min-w-0 flex-col lg:min-h-0">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-3 sm:px-8">
            <div className="flex items-baseline gap-3">
              <h2 className="text-[13px] font-medium">Transcript</h2>
              <span className="meta">
                {transcript.length} {transcript.length === 1 ? "line" : "lines"}
              </span>
            </div>
            <span className="max-w-full truncate font-mono text-[10px] tracking-[0.04em] text-faint">
              {transcriptLabel}
            </span>
          </div>

          {transcription?.error ? (
            <p
              role="alert"
              className="mx-5 mt-3 rounded-lg border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-5 text-text sm:mx-8"
            >
              {transcription.error}
            </p>
          ) : null}

          <div className="relative flex-1 lg:min-h-0">
            <ol
              ref={listRef}
              role="log"
              aria-label="Live transcript"
              onScroll={(event) => {
                const list = event.currentTarget;
                const atBottom =
                  list.scrollHeight - list.scrollTop - list.clientHeight < 64;
                setPinned(atBottom);
              }}
              className="scroll-slim max-h-[62dvh] overflow-y-auto pb-6 lg:h-full lg:max-h-none"
            >
              {transcript.length === 0 && !interim ? (
                <li className="flex min-h-[320px] flex-col items-center justify-center px-6 py-16 text-center lg:min-h-full">
                  <p className="text-[15px] text-text">Listening</p>
                  <p className="mt-2 max-w-sm text-xs leading-5 text-faint">
                    {transcription
                      ? `${transcription.label} transcribes every five seconds.`
                      : emptyMessage(speechStatus)}
                  </p>
                </li>
              ) : null}
              {transcript.map((line) => (
                <LineRow
                  key={line.id}
                  line={line}
                  onCycle={onCycleSpeaker}
                  onFlag={onToggleFlag}
                />
              ))}
              {interim ? (
                <li className="grid grid-cols-[46px_minmax(0,1fr)] gap-3 px-5 py-3.5 text-[17px] leading-[1.65] text-muted sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-5 sm:px-8">
                  <span aria-hidden />
                  <span>
                    {interim}
                    <span
                      className="ml-1 inline-block h-4 w-[2px] translate-y-[2px] bg-accent"
                      aria-hidden
                    />
                  </span>
                </li>
              ) : null}
            </ol>
            {!pinned && transcript.length > 0 ? (
              <button
                type="button"
                onClick={jumpToLatest}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border border-line bg-black/90 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.04em] text-text backdrop-blur-md transition-colors hover:border-white/40"
              >
                Jump to latest
              </button>
            ) : null}
          </div>

          <p className="shrink-0 border-t border-line-soft px-5 py-3 font-mono text-[10px] leading-4 tracking-[0.04em] text-faint sm:px-8">
            {transcription
              ? "Chunks go to the configured provider and are deleted after each request. The recording stays in memory."
              : "Audio is in memory only. Download it in the report."}
          </p>
        </main>

        <aside className="flex scroll-slim flex-col border-t border-line bg-[#070707] lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          <section className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[13px] font-medium">Signal</h2>
              <span className="meta">{stereo ? "Stereo" : "Mono"}</span>
            </div>
            {meter && settings ? (
              <div className="mt-4 space-y-5">
                <Trace
                  label={`CH 1 · ${speakerLabel(channelMap[0])}`}
                  level={firstLevel}
                  clipped={meter.clipped[0] > 0}
                />
                {stereo ? (
                  <Trace
                    label={`CH 2 · ${speakerLabel(channelMap[1])}`}
                    level={secondLevel}
                    clipped={meter.clipped[1] > 0}
                  />
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-5 text-faint">Waiting for meters.</p>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line-soft pt-4">
              <div className="col-span-2">
                <dt className="meta">Device</dt>
                <dd className="mt-1 truncate text-[12px] text-text/80">
                  {settings?.deviceLabel ?? "No input"}
                </dd>
              </div>
              <div>
                <dt className="meta">Route</dt>
                <dd className="mt-1 font-mono text-[11px] text-text/80">
                  {inputMeta}
                </dd>
              </div>
              {stereo ? (
                <div>
                  <dt className="meta">L/R match</dt>
                  <dd
                    className={`mt-1 font-mono text-[11px] ${
                      dualMono ? "text-text" : "text-text/80"
                    }`}
                  >
                    {correlationText(correlation)}
                  </dd>
                </div>
              ) : null}
            </dl>
            {dualMono ? (
              <p className="mt-3 text-[11px] leading-5 text-faint">
                Both channels carry the same mix. Labels are unverified.
              </p>
            ) : null}
          </section>

          <section className="flex flex-col border-t border-line p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="notes-heading" className="text-[13px] font-medium">
                Notes
              </h2>
              <button
                type="button"
                onClick={mark}
                className="cursor-pointer font-mono text-[10px] tracking-[0.04em] text-muted transition-colors hover:text-text"
              >
                Mark moment · M
              </button>
            </div>
            <textarea
              ref={notesRef}
              aria-labelledby="notes-heading"
              value={notes}
              onChange={(event) => onNotes(event.target.value)}
              rows={5}
              placeholder="What happened worth returning to?"
              className="mt-3 min-h-[132px] w-full resize-none bg-transparent text-[13px] leading-6 text-text placeholder:text-faint focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-3 font-mono text-[10px] tracking-[0.04em] text-faint">
              <span>{moments.length} moments</span>
              <span>{flags} flags</span>
            </div>
            {moments.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {moments.map((moment, index) => (
                  <li
                    key={`${moment.at}-${index}`}
                    className="font-mono text-[10px] tabular-nums text-faint"
                  >
                    {clock(moment.at)}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="border-t border-line p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-medium">Speaker map</h2>
              <button
                type="button"
                onClick={() => onChannelMap([channelMap[1], channelMap[0]])}
                className="cursor-pointer font-mono text-[10px] tracking-[0.04em] text-muted transition-colors hover:text-text"
              >
                Swap
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {Array.from({ length: stereo ? 2 : 1 }, (_, index) => (
                <div key={index}>
                  <span className="meta">Channel {index + 1}</span>
                  <div
                    className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-line bg-black/40 p-1"
                    role="group"
                    aria-label={`Speaker on channel ${index + 1}`}
                  >
                    {SPEAKERS.map((option) => {
                      const active = channelMap[index] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const next: ChannelMap = [...channelMap];
                            next[index] = option;
                            onChannelMap(next);
                          }}
                          className={`min-h-9 cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "bg-text text-black"
                              : "text-faint hover:bg-white/[0.05] hover:text-text"
                          }`}
                        >
                          {option === "unlabeled" ? "None" : speakerLabel(option)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-5 text-faint">
              {stereo
                ? "Labels come from which channel carried the turn. This is not diarization; correct any line that is wrong."
                : "Mono input. Every line starts unlabeled; set speakers by hand. Separation needs diarization."}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
