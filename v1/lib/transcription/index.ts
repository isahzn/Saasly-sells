import { getMaiStatus, transcribeWithMai } from "@/lib/transcription/mai";
import {
  getOpenWhisprStatus,
  transcribeWithOpenWhispr,
} from "@/lib/transcription/openwhispr";
import type {
  TranscriptionRequest,
  TranscriptionResult,
  TranscriptionStatus,
} from "@/lib/transcription/types";

let cachedStatus: { at: number; value: TranscriptionStatus } | null = null;
const STATUS_TTL_MS = 5000;

export function transcriptionProvider(): "openwhispr" | "mai" {
  const configured = process.env.TRANSCRIPTION_PROVIDER;
  if (configured === "openwhispr" || configured === "mai") {
    return configured;
  }
  return process.env.NODE_ENV === "production" ? "mai" : "openwhispr";
}

export async function getTranscriptionStatus(
  force = false,
): Promise<TranscriptionStatus> {
  if (!force && cachedStatus && Date.now() - cachedStatus.at < STATUS_TTL_MS) {
    return cachedStatus.value;
  }

  const value = transcriptionProvider() === "mai"
    ? await getMaiStatus()
    : await getOpenWhisprStatus();
  cachedStatus = { at: Date.now(), value };
  return value;
}

export async function transcribeAudio(
  request: TranscriptionRequest,
): Promise<TranscriptionResult> {
  return transcriptionProvider() === "mai"
    ? transcribeWithMai(request)
    : transcribeWithOpenWhispr(request);
}
