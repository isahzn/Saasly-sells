export type TranscriptionStatus = {
  available: boolean;
  provider: "openwhispr" | "mai" | "none";
  label: string;
  model: string | null;
  detail: string;
};

export type TranscriptionRequest = {
  audio: Uint8Array;
  mimeType: string;
  language?: string;
};

export type TranscriptionResult = {
  text: string;
  provider: string;
  model: string;
  latencyMs: number;
};

export interface TranscriptionProvider {
  readonly id: string;
  readonly label: string;
  status(): Promise<TranscriptionStatus>;
  transcribe(request: TranscriptionRequest): Promise<TranscriptionResult>;
}
