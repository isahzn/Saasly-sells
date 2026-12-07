import type {
  TranscriptionRequest,
  TranscriptionResult,
  TranscriptionStatus,
} from "@/lib/transcription/types";

const MODEL = "mai-transcribe-2";

export async function getMaiStatus(): Promise<TranscriptionStatus> {
  const configured = Boolean(process.env.MAI_TRANSCRIBE_API_KEY);
  return {
    available: false,
    provider: "mai",
    label: "MAI Transcribe 2",
    model: MODEL,
    detail: configured
      ? "MAI Transcribe 2 is configured, but its API call is not implemented yet."
      : "MAI Transcribe 2 is not wired yet. Set TRANSCRIPTION_PROVIDER=openwhispr for local development.",
  };
}

export async function transcribeWithMai(
  request: TranscriptionRequest,
): Promise<TranscriptionResult> {
  void request;
  throw new Error(
    "MAI Transcribe 2 is not wired yet. Set TRANSCRIPTION_PROVIDER=openwhispr for local development.",
  );
}
