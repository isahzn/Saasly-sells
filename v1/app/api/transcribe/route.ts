import { NextResponse } from "next/server";
import {
  getTranscriptionStatus,
  transcribeAudio,
} from "@/lib/transcription";
import type { TranscriptionStatus } from "@/lib/transcription/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Transcription failed.";
}

export async function GET() {
  try {
    return NextResponse.json(await getTranscriptionStatus(true));
  } catch (error) {
    const fallback: TranscriptionStatus = {
      available: false,
      provider: "none",
      label: "Transcription unavailable",
      model: null,
      detail: errorMessage(error),
    };
    return NextResponse.json(fallback);
  }
}

export async function POST(request: Request) {
  const status = await getTranscriptionStatus();
  if (!status.available) {
    return NextResponse.json({ error: status.detail }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected a multipart form." }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof File) || audio.size === 0) {
    return NextResponse.json({ error: "Attach an audio chunk." }, { status: 400 });
  }
  if (audio.size > MAX_BYTES) {
    return NextResponse.json({ error: "Audio chunk is too large." }, { status: 413 });
  }

  const language = form.get("language");

  try {
    const result = await transcribeAudio({
      audio: new Uint8Array(await audio.arrayBuffer()),
      mimeType: audio.type || "audio/webm",
      language: typeof language === "string" && language ? language : undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: 502 });
  }
}
