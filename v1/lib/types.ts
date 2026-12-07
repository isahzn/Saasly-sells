export type Speaker = "you" | "them" | "unlabeled";

export type ChannelMap = [Speaker, Speaker];

export type TranscriptLine = {
  id: string;
  at: number;
  text: string;
  speaker: Speaker;
  confidence: number | null;
  mislabeled: boolean;
};

export type AudioSettings = {
  deviceId: string;
  deviceLabel: string;
  channelCount: number;
  sampleRate: number;
  echoCancellation: boolean;
  noiseSuppression: boolean;
  autoGainControl: boolean;
};

export type SignalStats = {
  speechSec: [number, number];
  peak: [number, number];
  clipped: [number, number];
  correlation: number | null;
};

export type Moment = {
  at: number;
  label: string;
};

export type BothSidesAnswer = "unchecked" | "yes" | "no";
export type SeparationAnswer = "unchecked" | "channels" | "mono";

export type Answers = {
  bothSides: BothSidesAnswer;
  separation: SeparationAnswer;
};

export type TranscriptionMeta = {
  provider: string;
  model: string;
};

export type TestReport = {
  id: string;
  startedAt: string;
  durationSec: number;
  prospect: string;
  company: string;
  offer: string;
  consent: boolean;
  settings: AudioSettings;
  channelMap: ChannelMap;
  transcript: TranscriptLine[];
  moments: Moment[];
  notes: string;
  routingNotes: string;
  stats: SignalStats;
  answers: Answers;
  words: number;
  transcription?: TranscriptionMeta | null;
};

export type VerdictLevel = "go" | "partial" | "no-go" | "review";

export type Verdict = {
  level: VerdictLevel;
  title: string;
  detail: string;
};

export type SavedTestSummary = {
  id: string;
  startedAt: string;
  deviceLabel: string;
  durationSec: number;
  verdict: VerdictLevel;
};
