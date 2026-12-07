import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import type {
  TranscriptionRequest,
  TranscriptionResult,
  TranscriptionStatus,
} from "@/lib/transcription/types";

const DEFAULT_MODEL = "parakeet-tdt-0.6b-v3";
const BRIDGE_FILE = path.join(homedir(), ".openwhispr", "cli-bridge.json");
const DEFAULT_LANGUAGE = "en";

type Bridge = {
  port: number;
  token: string;
};

type ModelRow = {
  provider?: unknown;
  model?: unknown;
  downloaded?: unknown;
};

function modelId(): string {
  return process.env.OPENWHISPR_MODEL || DEFAULT_MODEL;
}

function language(): string {
  return process.env.OPENWHISPR_LANGUAGE || DEFAULT_LANGUAGE;
}

function extensionFor(mimeType: string): string {
  const base = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base.includes("ogg")) {
    return "ogg";
  }
  if (base.includes("wav")) {
    return "wav";
  }
  if (base.includes("mp4") || base.includes("m4a")) {
    return "m4a";
  }
  if (base.includes("mpeg") || base.includes("mp3")) {
    return "mp3";
  }
  return "webm";
}

async function readBridge(): Promise<Bridge> {
  const raw = await fs.readFile(BRIDGE_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (
    typeof parsed !== "object"
    || parsed === null
    || !("port" in parsed)
    || !("token" in parsed)
    || typeof parsed.port !== "number"
    || typeof parsed.token !== "string"
  ) {
    throw new Error("OpenWhispr wrote an invalid bridge file.");
  }
  return { port: parsed.port, token: parsed.token };
}

function authHeaders(bridge: Bridge): Record<string, string> {
  return { authorization: `Bearer ${bridge.token}` };
}

function payloadText(payload: unknown): string | null {
  if (
    typeof payload !== "object"
    || payload === null
    || !("data" in payload)
    || typeof payload.data !== "object"
    || payload.data === null
  ) {
    return null;
  }
  const data = payload.data;
  if (!("text" in data) || typeof data.text !== "string") {
    return null;
  }
  return data.text;
}

function payloadError(payload: unknown): string | null {
  if (
    typeof payload !== "object"
    || payload === null
    || !("error" in payload)
    || typeof payload.error !== "object"
    || payload.error === null
  ) {
    return null;
  }
  const error = payload.error;
  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }
  return null;
}

export async function getOpenWhisprStatus(): Promise<TranscriptionStatus> {
  const model = modelId();

  try {
    const bridge = await readBridge();
    const health = await fetch(`http://127.0.0.1:${bridge.port}/v1/health`, {
      headers: authHeaders(bridge),
      signal: AbortSignal.timeout(1500),
    });

    if (health.status === 401) {
      return {
        available: false,
        provider: "openwhispr",
        label: "Parakeet TDT · local",
        model,
        detail: "OpenWhispr rejected the bridge token. Restart OpenWhispr.",
      };
    }
    if (!health.ok) {
      return {
        available: false,
        provider: "openwhispr",
        label: "Parakeet TDT · local",
        model,
        detail: "OpenWhispr is running but its bridge is not healthy.",
      };
    }

    const modelsResponse = await fetch(
      `http://127.0.0.1:${bridge.port}/v1/transcribe/models`,
      { headers: authHeaders(bridge), signal: AbortSignal.timeout(2000) },
    );
    if (!modelsResponse.ok) {
      return {
        available: false,
        provider: "openwhispr",
        label: "Parakeet TDT · local",
        model,
        detail: "OpenWhispr did not return its model list.",
      };
    }

    const payload: unknown = await modelsResponse.json();
    const rows = typeof payload === "object"
      && payload !== null
      && "data" in payload
      && Array.isArray(payload.data)
      ? (payload.data as ModelRow[])
      : [];
    const installed = rows.find((row) => row.model === model && row.downloaded === true);

    if (!installed) {
      return {
        available: false,
        provider: "openwhispr",
        label: "Parakeet TDT · local",
        model,
        detail: `${model} is not downloaded in OpenWhispr.`,
      };
    }

    return {
      available: true,
      provider: "openwhispr",
      label: "Parakeet TDT · local",
      model,
      detail: "Runs through OpenWhispr on this machine.",
    };
  } catch {
    return {
      available: false,
      provider: "openwhispr",
      label: "Parakeet TDT · local",
      model,
      detail: "OpenWhispr is not running. Start it to use the local transcript.",
    };
  }
}

export async function transcribeWithOpenWhispr(
  request: TranscriptionRequest,
): Promise<TranscriptionResult> {
  const bridge = await readBridge();
  const model = modelId();
  const started = Date.now();
  const file = path.join(
    tmpdir(),
    `saasly-transcribe-${randomUUID()}.${extensionFor(request.mimeType)}`,
  );

  await fs.writeFile(file, Buffer.from(request.audio));

  try {
    const response = await fetch(
      `http://127.0.0.1:${bridge.port}/v1/transcribe`,
      {
        method: "POST",
        headers: {
          ...authHeaders(bridge),
          "content-type": "application/json",
        },
        body: JSON.stringify({
          path: file,
          model,
          language: request.language || language(),
        }),
        signal: AbortSignal.timeout(45_000),
      },
    );

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        payloadError(payload) || `OpenWhispr returned ${response.status}.`,
      );
    }

    const text = payloadText(payload);
    if (text === null) {
      throw new Error("OpenWhispr returned an unexpected response.");
    }

    const data = typeof payload === "object"
      && payload !== null
      && "data" in payload
      && typeof payload.data === "object"
      && payload.data !== null
      ? payload.data
      : {};

    return {
      text,
      provider: "provider" in data && typeof data.provider === "string"
        ? data.provider
        : "nvidia",
      model: "model" in data && typeof data.model === "string"
        ? data.model
        : model,
      latencyMs: Date.now() - started,
    };
  } finally {
    await fs.unlink(file).catch(() => undefined);
  }
}
