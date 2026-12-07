import type {
  AudioSettings,
  Speaker,
  TestReport,
  Verdict,
} from "@/lib/types";
import { clock } from "@/lib/format";

export function countWords(lines: { text: string }[]): number {
  return lines.reduce((total, line) => {
    const text = line.text.trim();
    return total + (text ? text.split(/\s+/).length : 0);
  }, 0);
}

export function speakerLabel(speaker: Speaker): string {
  if (speaker === "you") {
    return "You";
  }
  if (speaker === "them") {
    return "Them";
  }
  return "Unlabeled";
}

export function processingLabel(settings: AudioSettings): string {
  const applied = [
    settings.echoCancellation ? "echo cancellation" : "",
    settings.noiseSuppression ? "noise suppression" : "",
    settings.autoGainControl ? "AGC" : "",
  ].filter(Boolean);
  return applied.length > 0 ? applied.join(", ") : "bypassed";
}

export function separationFinding(report: TestReport): {
  kind: "channels" | "dual-mono" | "mono" | "unknown";
  label: string;
  detail: string;
} {
  if (report.settings.channelCount < 2) {
    return {
      kind: "mono",
      label: "Mono input",
      detail: "Both sides share one channel. Speaker labels need diarization or manual tagging.",
    };
  }

  const correlation = report.stats.correlation;
  if (correlation == null) {
    return {
      kind: "unknown",
      label: "Not measured",
      detail: "Both channels were never active at the same time, so L/R match was not measured.",
    };
  }

  if (correlation > 0.92) {
    return {
      kind: "dual-mono",
      label: "Dual-mono",
      detail: `Left and right match ${correlation.toFixed(2)}. The route is duplicating one mix, not splitting the two sides.`,
    };
  }

  return {
    kind: "channels",
    label: "Separate channels",
    detail: `Left and right match ${correlation.toFixed(2)}. Channel-based labels are viable.`,
  };
}

export function computeVerdict(report: TestReport): Verdict {
  if (!report.consent) {
    return {
      level: "no-go",
      title: "No-go",
      detail: "Consent was not confirmed. The recording is discarded and this test cannot be used as proof.",
    };
  }

  const words = report.words || countWords(report.transcript);
  const separation = separationFinding(report);
  const bothAuto = report.settings.channelCount >= 2
    && report.stats.speechSec[0] >= 1.5
    && report.stats.speechSec[1] >= 1.5;

  const autoNote = bothAuto
    ? "Both channels carried speech."
    : report.settings.channelCount < 2
      ? "Mono input, so the channels cannot prove both sides."
      : "One channel carried little or no speech.";

  if (report.answers.bothSides === "no") {
    return {
      level: "no-go",
      title: "No-go",
      detail: "You marked one side as missing. Fix the route before building the loop.",
    };
  }

  if (words < 15) {
    return {
      level: "no-go",
      title: "No-go",
      detail: `The transcript has ${words} words. Capture a real test with both voices before judging the path.`,
    };
  }

  if (report.answers.bothSides === "unchecked" || report.answers.separation === "unchecked") {
    return {
      level: "review",
      title: "Needs review",
      detail: `Play the audio and confirm both checks. ${autoNote}`,
    };
  }

  if (report.answers.separation === "mono") {
    return {
      level: "partial",
      title: "Partial",
      detail: "Both sides are captured, but the labels need diarization. That is not built yet.",
    };
  }

  if (separation.kind === "channels") {
    return {
      level: "go",
      title: "Go",
      detail: "Both sides are captured, transcribable, and the two channels are distinct.",
    };
  }

  return {
    level: "review",
    title: "Needs review",
    detail: separation.detail,
  };
}

export function reportMarkdown(report: TestReport, verdict: Verdict): string {
  const flagged = report.transcript.filter((line) => line.mislabeled).length;
  const lines = report.transcript.length;
  const accuracy = lines > 0 ? Math.round(((lines - flagged) / lines) * 100) : null;
  const separation = separationFinding(report);

  const transcript = report.transcript.length > 0
    ? report.transcript
      .map((line) => `[${clock(line.at)}] ${speakerLabel(line.speaker)}${line.mislabeled ? " (label flagged wrong)" : ""}: ${line.text}`)
      .join("\n")
    : "No transcript was captured.";

  const moments = report.moments.length > 0
    ? report.moments.map((moment) => `- ${clock(moment.at)}`).join("\n")
    : "None.";

  return [
    "# Saasly Sells — audio test",
    "",
    `- Date: ${report.startedAt}`,
    `- Duration: ${clock(report.durationSec)}`,
    `- Prospect: ${report.prospect || "—"}`,
    `- Company: ${report.company || "—"}`,
    `- Offer: ${report.offer || "—"}`,
    `- Consent confirmed: ${report.consent ? "yes" : "no"}`,
    "",
    "## Verdict",
    "",
    `**${verdict.title}** — ${verdict.detail}`,
    "",
    "## Setup",
    "",
    `- Device: ${report.settings.deviceLabel}`,
    `- Channels: ${report.settings.channelCount === 2 ? "2 (stereo)" : "1 (mono)"}`,
    `- Sample rate: ${report.settings.sampleRate} Hz`,
    `- Processing: ${processingLabel(report.settings)}`,
    `- Transcription: ${report.transcription ? `${report.transcription.provider} · ${report.transcription.model}` : "not recorded"}`,
    `- Routing notes: ${report.routingNotes || "—"}`,
    "",
    "## Evidence",
    "",
    `- Speech per channel: CH 1 ${report.stats.speechSec[0].toFixed(1)} s / CH 2 ${report.stats.speechSec[1].toFixed(1)} s`,
    `- Peak: CH 1 ${report.stats.peak[0].toFixed(2)} / CH 2 ${report.stats.peak[1].toFixed(2)}`,
    `- Clipped samples: CH 1 ${report.stats.clipped[0]} / CH 2 ${report.stats.clipped[1]}`,
    `- L/R correlation: ${report.stats.correlation == null ? "not measured" : report.stats.correlation.toFixed(2)}`,
    `- Separation finding: ${separation.label} — ${separation.detail}`,
    `- Transcript: ${lines} lines / ${countWords(report.transcript)} words`,
    `- Mislabeled turns: ${flagged}${accuracy == null ? "" : ` (${accuracy}% label accuracy)`}`,
    `- Both sides audible (manual): ${report.answers.bothSides}`,
    `- Separation (manual): ${report.answers.separation}`,
    "",
    "## Notes",
    "",
    report.notes || "None.",
    "",
    "## Moments",
    "",
    moments,
    "",
    "## Transcript",
    "",
    transcript,
    "",
    "---",
    "",
    "Audio was not stored. The transcript and this report live in the browser's local storage.",
    "",
  ].join("\n");
}
