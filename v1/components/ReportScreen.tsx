"use client";

import { Button } from "@/components/Button";
import { downloadBlob, downloadText } from "@/lib/download";
import { clock, fileStamp } from "@/lib/format";
import {
  countWords,
  processingLabel,
  reportMarkdown,
  separationFinding,
  speakerLabel,
} from "@/lib/report";
import type { Answers, TestReport, Verdict } from "@/lib/types";

type Props = {
  report: TestReport;
  verdict: Verdict;
  audio: { blob: Blob; url: string } | null;
  fromHistory: boolean;
  onAnswers: (answers: Answers) => void;
  onNotes: (value: string) => void;
  onRoutingNotes: (value: string) => void;
  onNew: () => void;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function EvidencePanel({
  title,
  meta,
  rows,
}: {
  title: string;
  meta?: string;
  rows: Array<[string, string]>;
}) {
  return (
    <section className="surface overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 className="text-[13px] font-medium">{title}</h2>
        {meta ? <span className="meta">{meta}</span> : null}
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="border-b border-line-soft px-5 py-3 last:border-0 sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"
          >
            <dt className="meta">{label}</dt>
            <dd className="mt-1 break-words text-[13px] leading-5 text-text/85 sm:mt-0">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ReportScreen({
  report,
  verdict,
  audio,
  fromHistory,
  onAnswers,
  onNotes,
  onRoutingNotes,
  onNew,
}: Props) {
  const lines = report.transcript.length;
  const words = countWords(report.transcript);
  const flagged = report.transcript.filter((line) => line.mislabeled).length;
  const accuracy = lines > 0
    ? Math.round(((lines - flagged) / lines) * 100)
    : null;
  const separation = separationFinding(report);
  const base = `saasly-audio-test-${fileStamp(report.startedAt)}`;
  const isGo = verdict.level === "go";

  const audioEvidence: Array<[string, string]> = [
    ["Input", report.settings.deviceLabel],
    ["Channels", report.settings.channelCount === 2 ? "2 · stereo" : "1 · mono"],
    ["Sample rate", `${report.settings.sampleRate} Hz`],
    ["Processing", processingLabel(report.settings)],
    [
      "Speech per channel",
      `${report.stats.speechSec[0].toFixed(1)} s / ${report.stats.speechSec[1].toFixed(1)} s`,
    ],
    [
      "L/R match",
      report.stats.correlation == null
        ? "—"
        : report.stats.correlation.toFixed(2),
    ],
    ["Separation", separation.label],
  ];

  const transcriptEvidence: Array<[string, string]> = [
    [
      "Transcription",
      report.transcription
        ? `${report.transcription.provider} · ${report.transcription.model}`
        : "Not recorded",
    ],
    ["Transcript", `${lines} lines / ${words} words`],
    ["Label flags", String(flagged)],
  ];

  const summary = [
    { label: "Duration", value: clock(report.durationSec) },
    { label: "Words", value: String(words) },
    { label: "Label accuracy", value: accuracy == null ? "—" : `${accuracy}%` },
    {
      label: "Channels",
      value: report.settings.channelCount === 2 ? "Stereo" : "Mono",
    },
  ];

  const downloadMarkdown = () => {
    downloadText(
      `${base}.md`,
      reportMarkdown(report, verdict),
      "text/markdown",
    );
  };

  const downloadJson = () => {
    downloadText(`${base}.json`, JSON.stringify(report, null, 2), "application/json");
  };

  const downloadAudio = () => {
    if (!audio) {
      return;
    }
    const extension = audio.blob.type.includes("ogg") ? "ogg" : "webm";
    downloadBlob(audio.blob, `${base}.${extension}`);
  };

  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 pb-16 pt-6 sm:px-8 sm:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onNew}
          className="cursor-pointer font-mono text-[10px] tracking-[0.04em] text-muted transition-colors hover:text-text"
        >
          ← New recording
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill">
            {report.consent ? "Saved locally" : "Not saved"}
          </span>
          {report.consent ? (
            <>
              <Button variant="secondary" onClick={downloadMarkdown}>
                Report .md
              </Button>
              <Button variant="secondary" onClick={downloadJson}>
                JSON
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <header className="mt-10">
        <p
          className="font-mono text-[10px] tracking-[0.04em] text-faint"
          suppressHydrationWarning
        >
          {formatDate(report.startedAt)}
        </p>
        <h1 className="mt-3 text-balance text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.045em]">
          {report.prospect || "Untitled call"}
          {report.company ? (
            <span className="text-muted"> · {report.company}</span>
          ) : null}
        </h1>
      </header>

      <section
        className={`mt-8 border-y py-8 ${
          isGo ? "border-accent/40" : "border-line"
        }`}
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <div>
            <p className="meta">Verdict</p>
            <h2
              className={`mt-2 text-[clamp(2.75rem,6vw,4.25rem)] font-medium leading-[0.95] tracking-[-0.05em] ${
                isGo ? "text-accent" : "text-text"
              }`}
            >
              {verdict.title}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
              {verdict.detail}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-end">
            {summary.map((item) => (
              <div key={item.label}>
                <dt className="meta">{item.label}</dt>
                <dd className="mt-1 font-mono text-[15px] tabular-nums tracking-[-0.02em] text-text/90">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {report.consent ? (
          <div className="mt-8 border-t border-line-soft pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="both-sides" className="mb-2 block text-[13px] text-muted">
                  Both sides audible in playback
                </label>
                <select
                  id="both-sides"
                  className="field text-sm"
                  value={report.answers.bothSides}
                  onChange={(event) => onAnswers({
                    ...report.answers,
                    bothSides: event.target.value as Answers["bothSides"],
                  })}
                >
                  <option value="unchecked">Not checked</option>
                  <option value="yes">Yes, both sides</option>
                  <option value="no">No, one side missing</option>
                </select>
              </div>
              <div>
                <label htmlFor="separation" className="mb-2 block text-[13px] text-muted">
                  Speaker separation
                </label>
                <select
                  id="separation"
                  className="field text-sm"
                  value={report.answers.separation}
                  onChange={(event) => onAnswers({
                    ...report.answers,
                    separation: event.target.value as Answers["separation"],
                  })}
                >
                  <option value="unchecked">Not checked</option>
                  <option value="channels">Separate channels</option>
                  <option value="mono">Mono or mixed</option>
                </select>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-xs leading-5 text-faint">
              Play the recording before answering. The meters cannot tell a
              duplicated mix from two real sides.
            </p>
          </div>
        ) : (
          <p className="mt-6 rounded-lg border border-white/20 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-text">
            Consent was never confirmed. This recording was discarded, the
            report is not saved, and the exports are disabled.
          </p>
        )}
      </section>

      <section className="surface mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-[15px] font-medium">Recording</h2>
            <span className="pill">{audio ? "In memory" : "Not stored"}</span>
          </div>
        </div>
        {report.consent && audio ? (
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <audio
              controls
              preload="metadata"
              src={audio.url}
              className="h-11 w-full flex-1"
            />
            <Button variant="secondary" onClick={downloadAudio}>
              Download audio
            </Button>
          </div>
        ) : (
          <p className="mt-3 text-sm leading-6 text-muted">
            {!report.consent
              ? "The recording was discarded. No audio is kept."
              : fromHistory
                ? "Saved tests keep the report, not the audio. Audio was never written to storage."
                : "The browser is still finishing the file. If nothing appears, the recording was empty."}
          </p>
        )}
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <EvidencePanel
          title="Audio route"
          meta={report.settings.channelCount === 2 ? "Stereo" : "Mono"}
          rows={audioEvidence}
        />
        <EvidencePanel
          title="Transcript"
          meta={`${lines} lines`}
          rows={transcriptEvidence}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="surface p-5 sm:p-6">
          <label htmlFor="report-notes" className="meta">
            Notes
          </label>
          <textarea
            id="report-notes"
            value={report.notes}
            onChange={(event) => onNotes(event.target.value)}
            rows={6}
            placeholder="What worked, what broke, what to change."
            className="field mt-3 min-h-[150px]"
          />
        </section>
        <section className="surface p-5 sm:p-6">
          <label htmlFor="route-notes" className="meta">
            Routing notes
          </label>
          <textarea
            id="route-notes"
            value={report.routingNotes}
            onChange={(event) => onRoutingNotes(event.target.value)}
            rows={6}
            placeholder="Phone, OS, connection, volume, echo."
            className="field mt-3 min-h-[150px]"
          />
        </section>
      </div>

      <section className="surface mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
          <h2 className="text-[13px] font-medium">Transcript</h2>
          <span className="meta">
            {lines} lines / {words} words
          </span>
        </div>
        <ol className="scroll-slim max-h-[520px] overflow-y-auto">
          {report.transcript.length === 0 ? (
            <li className="px-5 py-6 text-sm text-muted">
              No transcript was captured.
            </li>
          ) : (
            report.transcript.map((line) => (
              <li
                key={line.id}
                className="grid grid-cols-[46px_minmax(0,1fr)] gap-3 border-b border-line-soft px-5 py-3.5 last:border-0 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-5"
              >
                <span className="pt-1 font-mono text-[10px] tabular-nums text-faint">
                  {clock(line.at)}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[11px] font-medium tracking-[0.02em] ${
                      line.speaker === "you"
                        ? "text-text"
                        : line.speaker === "them"
                          ? "text-muted"
                          : "text-faint"
                    }`}
                  >
                    {speakerLabel(line.speaker)}
                    {line.mislabeled ? (
                      <span className="ml-2 font-mono text-[10px] font-normal text-muted">
                        label flagged
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-[17px] leading-[1.65] text-text/90">
                    {line.text}
                  </p>
                </div>
              </li>
            ))
          )}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line-soft pt-5">
        <Button variant="primary" onClick={onNew}>
          New recording
        </Button>
        <p className="max-w-lg text-[11px] leading-5 text-faint">
          {report.transcription
            ? "Audio chunks were sent to the transcription provider during this test and are not kept by Saasly. The full recording stays in memory."
            : "Audio stays in memory and is never uploaded. Saved tests keep the transcript and report in local storage for this browser."}
        </p>
      </div>
    </main>
  );
}
