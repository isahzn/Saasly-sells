import type {
  AudioSettings,
  Moment,
  TestReport,
  TranscriptLine,
} from "@/lib/types";

export const PREVIEW_SETTINGS: AudioSettings = {
  deviceId: "preview-device",
  deviceLabel: "iPhone USB audio (preview)",
  channelCount: 2,
  sampleRate: 48000,
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

export const PREVIEW_TRANSCRIPT: TranscriptLine[] = [
  {
    id: "preview-1",
    at: 4,
    text: "Dana? Sam from Saasly Sells. I'll be quick: you just opened a second warehouse.",
    speaker: "you",
    confidence: 0.94,
    mislabeled: false,
  },
  {
    id: "preview-2",
    at: 9,
    text: "Sorry, who is this?",
    speaker: "them",
    confidence: 0.88,
    mislabeled: false,
  },
  {
    id: "preview-3",
    at: 13,
    text: "Sam. I work with 3PLs on intake. Is this a bad time?",
    speaker: "you",
    confidence: 0.97,
    mislabeled: false,
  },
  {
    id: "preview-4",
    at: 19,
    text: "We already have a system for that.",
    speaker: "them",
    confidence: 0.91,
    mislabeled: false,
  },
  {
    id: "preview-5",
    at: 24,
    text: "It works fine, we just—",
    speaker: "them",
    confidence: 0.9,
    mislabeled: true,
  },
  {
    id: "preview-6",
    at: 31,
    text: "Totally fair. I'm not asking you to replace it. Where does it still drop the ball?",
    speaker: "you",
    confidence: 0.96,
    mislabeled: false,
  },
];

export const PREVIEW_MOMENTS: Moment[] = [
  { at: 19, label: "" },
  { at: 31, label: "" },
];

export const PREVIEW_REPORT: TestReport = {
  id: "preview-report",
  startedAt: "2026-12-03T13:20:00.000Z",
  durationSec: 412,
  prospect: "Dana Whitfield",
  company: "Acme Logistics",
  offer: "Booked-out intake audits for 3PLs",
  consent: true,
  settings: PREVIEW_SETTINGS,
  channelMap: ["you", "them"],
  transcript: PREVIEW_TRANSCRIPT,
  moments: PREVIEW_MOMENTS,
  notes: "[00:19] First objection. Answered with a question instead of a pitch.\n[00:31] Prospect described the handoff gap. Next step offered.",
  routingNotes: "USB-C from iPhone. Stereo input. Phone volume 70%. No echo.",
  stats: {
    speechSec: [64.2, 82.7],
    peak: [0.71, 0.63],
    clipped: [0, 0],
    correlation: 0.07,
  },
  answers: { bothSides: "yes", separation: "channels" },
  words: 0,
  transcription: {
    provider: "nvidia",
    model: "parakeet-tdt-0.6b-v3",
  },
};
