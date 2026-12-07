"use client";

import type { TranscriptionResult } from "@/lib/transcription/types";

const CHUNK_MS = 5000;
const MIN_SPEECH_SEC = 0.3;
const DRAIN_MS = 15_000;
const PREFERRED_MIME = "audio/webm;codecs=opus";

export type ChunkTranscript = {
  text: string;
  channel: 0 | 1;
  at: number;
  provider: string;
  model: string;
};

export type SessionUpdate = {
  pending: number;
  latencyMs: number | null;
  provider: string | null;
  model: string | null;
  error: string | null;
};

type RecordedChunk = {
  blob: Blob;
  channel: 0 | 1;
  from: number;
  to: number;
  speechSec: number;
};

type Deps = {
  channels: number;
  getChannelStream: (channel: 0 | 1) => MediaStream | null;
  getSpeechSeconds: (channel: 0 | 1) => number;
  onText: (result: ChunkTranscript) => void;
  onUpdate: (update: SessionUpdate) => void;
  language?: string;
};

function recorderOptions(): MediaRecorderOptions | undefined {
  return MediaRecorder.isTypeSupported(PREFERRED_MIME)
    ? { mimeType: PREFERRED_MIME }
    : undefined;
}

async function transcribeChunk(
  blob: Blob,
  language?: string,
): Promise<TranscriptionResult> {
  const form = new FormData();
  form.append("audio", blob, `chunk-${Date.now()}.webm`);
  if (language) {
    form.append("language", language);
  }

  const response = await fetch("/api/transcribe", {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(60_000),
  });

  const payload: unknown = await response.json().catch(() => null);
  const data = typeof payload === "object" && payload !== null ? payload : {};
  const error = "error" in data && typeof data.error === "string"
    ? data.error
    : null;

  if (!response.ok) {
    throw new Error(error || `Transcription failed (${response.status}).`);
  }

  return {
    text: "text" in data && typeof data.text === "string" ? data.text : "",
    provider: "provider" in data && typeof data.provider === "string"
      ? data.provider
      : "local",
    model: "model" in data && typeof data.model === "string" ? data.model : "",
    latencyMs: "latencyMs" in data && typeof data.latencyMs === "number"
      ? data.latencyMs
      : 0,
  };
}

class ChannelRecorder {
  private recorder: MediaRecorder | null = null;
  private timer: number | undefined;
  private stopped = false;
  private waiters: Array<() => void> = [];
  private speechAtStart = 0;

  constructor(
    private readonly stream: MediaStream,
    private readonly channel: 0 | 1,
    private readonly getSpeechSeconds: () => number,
    private readonly onChunk: (chunk: RecordedChunk) => void,
    private readonly onError: (message: string) => void,
  ) {}

  start(): void {
    this.stopped = false;
    this.record();
  }

  stop(): Promise<void> {
    this.stopped = true;
    if (this.timer !== undefined) {
      window.clearTimeout(this.timer);
      this.timer = undefined;
    }

    return new Promise((resolve) => {
      this.waiters.push(resolve);
      const recorder = this.recorder;
      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      } else if (!recorder) {
        this.flushWaiters();
      }
    });
  }

  private record(): void {
    if (this.stopped) {
      this.flushWaiters();
      return;
    }

    const from = performance.now();
    this.speechAtStart = this.getSpeechSeconds();
    const chunks: BlobPart[] = [];
    let recorder: MediaRecorder;

    try {
      const options = recorderOptions();
      recorder = options
        ? new MediaRecorder(this.stream, options)
        : new MediaRecorder(this.stream);
    } catch {
      this.stopped = true;
      this.onError("The browser could not start a local transcription chunk.");
      this.flushWaiters();
      return;
    }

    this.recorder = recorder;

    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    recorder.addEventListener("error", () => {
      this.onError("A local transcription chunk failed to record.");
    });

    recorder.addEventListener("stop", () => {
      this.recorder = null;
      const to = performance.now();
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      if (blob.size > 0) {
        this.onChunk({
          blob,
          channel: this.channel,
          from,
          to,
          speechSec: this.getSpeechSeconds() - this.speechAtStart,
        });
      }

      if (this.stopped) {
        this.flushWaiters();
      } else {
        this.record();
      }
    });

    recorder.start();
    this.timer = window.setTimeout(() => {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, CHUNK_MS);
  }

  private flushWaiters(): void {
    const waiters = this.waiters;
    this.waiters = [];
    waiters.forEach((resolve) => resolve());
  }
}

export class LocalTranscriptionSession {
  private recorders: ChannelRecorder[] = [];
  private queue: RecordedChunk[] = [];
  private running = false;
  private pending = 0;
  private latencyMs: number | null = null;
  private provider: string | null = null;
  private model: string | null = null;
  private error: string | null = null;
  private idleWaiters: Array<() => void> = [];
  private started = false;
  private aborted = false;
  private baseAt = 0;

  constructor(private readonly deps: Deps) {}

  start(baseAt: number): void {
    if (this.started) {
      return;
    }

    if (typeof MediaRecorder === "undefined") {
      this.error = "This browser cannot record transcription chunks.";
      this.emitUpdate();
      return;
    }

    this.started = true;
    this.aborted = false;
    this.baseAt = baseAt;
    const lastChannel = this.deps.channels >= 2 ? 1 : 0;

    for (let index = 0; index <= lastChannel; index += 1) {
      const channel: 0 | 1 = index === 0 ? 0 : 1;
      const stream = this.deps.getChannelStream(channel);
      if (!stream) {
        continue;
      }
      const recorder = new ChannelRecorder(
        stream,
        channel,
        () => this.deps.getSpeechSeconds(channel),
        (chunk) => {
          if (this.aborted || chunk.speechSec < MIN_SPEECH_SEC) {
            return;
          }
          this.queue.push(chunk);
          void this.pump();
        },
        (message) => {
          this.error = message;
          this.emitUpdate();
        },
      );
      this.recorders.push(recorder);
      recorder.start();
    }

    this.emitUpdate();
  }

  async stop(): Promise<void> {
    if (!this.started) {
      return;
    }
    this.started = false;
    const recorders = this.recorders;
    this.recorders = [];
    await Promise.all(recorders.map((recorder) => recorder.stop()));
    await this.waitForIdle(DRAIN_MS);
  }

  abort(): void {
    this.aborted = true;
    this.started = false;
    this.queue = [];
    const recorders = this.recorders;
    this.recorders = [];
    recorders.forEach((recorder) => {
      void recorder.stop();
    });
  }

  private async pump(): Promise<void> {
    if (this.running) {
      return;
    }
    this.running = true;

    while (this.queue.length > 0) {
      if (this.aborted) {
        this.queue = [];
        break;
      }

      const chunk = this.queue.shift();
      if (!chunk) {
        break;
      }

      this.pending += 1;
      this.emitUpdate();

      try {
        const result = await transcribeChunk(chunk.blob, this.deps.language);
        if (this.aborted) {
          continue;
        }
        this.latencyMs = result.latencyMs;
        this.provider = result.provider;
        this.model = result.model;
        this.error = null;

        const text = result.text.trim();
        if (text) {
          this.deps.onText({
            text,
            channel: chunk.channel,
            at: Math.max(0, (chunk.from - this.baseAt) / 1000),
            provider: result.provider,
            model: result.model,
          });
        }
      } catch (error) {
        this.error = error instanceof Error
          ? error.message
          : "Local transcription failed.";
      } finally {
        this.pending -= 1;
        this.emitUpdate();
      }
    }

    this.running = false;
    this.emitUpdate();
    this.notifyIdle();
  }

  private emitUpdate(): void {
    this.deps.onUpdate({
      pending: this.pending,
      latencyMs: this.latencyMs,
      provider: this.provider,
      model: this.model,
      error: this.error,
    });
  }

  private notifyIdle(): void {
    if (this.running || this.queue.length > 0) {
      return;
    }
    const waiters = this.idleWaiters;
    this.idleWaiters = [];
    waiters.forEach((resolve) => resolve());
  }

  private waitForIdle(timeoutMs: number): Promise<void> {
    if (!this.running && this.queue.length === 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) {
          return;
        }
        done = true;
        window.clearTimeout(timer);
        this.idleWaiters = this.idleWaiters.filter((waiter) => waiter !== finish);
        resolve();
      };
      const timer = window.setTimeout(finish, timeoutMs);
      this.idleWaiters.push(finish);
    });
  }
}
