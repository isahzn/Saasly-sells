"use client";

import type { AudioSettings, SignalStats } from "@/lib/types";

const SPEECH_RMS = 0.012;
const PEAK_DECAY = 0.985;
const FRAME_WINDOW_MS = 60_000;

export type MeterSnapshot = {
  channels: number;
  rms: [number, number];
  peak: [number, number];
  correlation: number | null;
  speechSec: [number, number];
  clipped: [number, number];
  live: boolean;
};

export type ChannelReading = {
  channel: 0 | 1;
  confidence: number;
} | null;

type Frame = {
  t: number;
  l: number;
  r: number;
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analysers: AnalyserNode[] = [];
  private buffers: Float32Array<ArrayBuffer>[] = [];
  private destinations: MediaStreamAudioDestinationNode[] = [];
  private raf = 0;
  private last = 0;
  private peak: [number, number] = [0, 0];
  private speechSec: [number, number] = [0, 0];
  private clipped: [number, number] = [0, 0];
  private correlation: number | null = null;
  private rms: [number, number] = [0, 0];
  private frames: Frame[] = [];
  private recorder: MediaRecorder | null = null;
  private settings: AudioSettings | null = null;
  private live = false;
  private stopping = false;
  private discardNext = false;

  onRecording?: (blob: Blob, url: string) => void;
  onDisconnect?: () => void;

  get audioSettings(): AudioSettings | null {
    return this.settings;
  }

  get channels(): number {
    return this.settings?.channelCount ?? 1;
  }

  get isListening(): boolean {
    return this.stream !== null;
  }

  getChannelStream(channel: 0 | 1): MediaStream | null {
    return this.destinations[channel]?.stream ?? null;
  }

  getSpeechSeconds(channel: 0 | 1): number {
    return this.speechSec[channel];
  }

  async listen(deviceId: string | null): Promise<AudioSettings> {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      throw new Error("This browser can't open a microphone.");
    }

    this.stopListening();

    const audio: MediaTrackConstraints = {
      channelCount: { ideal: 2 },
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    };
    if (deviceId) {
      audio.deviceId = { exact: deviceId };
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio });
    const track = stream.getAudioTracks()[0];
    if (!track) {
      stream.getTracks().forEach((item) => item.stop());
      throw new Error("No audio track came back from that input.");
    }

    this.stream = stream;

    try {
      const raw = track.getSettings();
      const channelCount = (raw.channelCount ?? 1) >= 2 ? 2 : 1;
      const ctx = new AudioContext({ latencyHint: "interactive" });
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const splitter = ctx.createChannelSplitter(2);
      source.connect(splitter);

      const analysers: AnalyserNode[] = [];
      const buffers: Float32Array<ArrayBuffer>[] = [];
      const destinations: MediaStreamAudioDestinationNode[] = [];
      for (let index = 0; index < 2; index += 1) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.25;
        splitter.connect(analyser, index);
        analysers.push(analyser);
        buffers.push(new Float32Array(analyser.fftSize));

        const destination = ctx.createMediaStreamDestination();
        splitter.connect(destination, index);
        destinations.push(destination);
      }

      const settings: AudioSettings = {
        deviceId: raw.deviceId ?? "",
        deviceLabel: track.label || "Default input",
        channelCount,
        sampleRate: raw.sampleRate ?? ctx.sampleRate,
        echoCancellation: Boolean(raw.echoCancellation),
        noiseSuppression: Boolean(raw.noiseSuppression),
        autoGainControl: Boolean(raw.autoGainControl),
      };

      this.ctx = ctx;
      this.source = source;
      this.analysers = analysers;
      this.buffers = buffers;
      this.destinations = destinations;
      this.settings = settings;
      this.stopping = false;

      track.addEventListener("ended", () => {
        if (!this.stopping) {
          this.onDisconnect?.();
        }
      });

      this.last = performance.now();
      this.raf = requestAnimationFrame(this.loop);
      return settings;
    } catch (error) {
      this.stopListening();
      throw error;
    }
  }

  startRecording(): void {
    if (!this.stream) {
      throw new Error("Check the input before starting a test.");
    }
    if (this.recorder) {
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      throw new Error("This browser can't record audio locally.");
    }

    this.resetSession();
    this.discardNext = false;

    const mimeType = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
    ].find((type) => MediaRecorder.isTypeSupported(type));

    const chunks: BlobPart[] = [];
    const recorder = mimeType
      ? new MediaRecorder(this.stream, { mimeType })
      : new MediaRecorder(this.stream);

    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    recorder.addEventListener("stop", () => {
      if (this.discardNext) {
        this.discardNext = false;
        return;
      }
      const blob = new Blob(chunks, { type: mimeType ?? "audio/webm" });
      if (blob.size === 0) {
        return;
      }
      const url = URL.createObjectURL(blob);
      this.onRecording?.(blob, url);
    });

    recorder.start(1000);
    this.recorder = recorder;
    this.live = true;
  }

  stopRecording(): void {
    this.live = false;
    const recorder = this.recorder;
    this.recorder = null;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }

  discardRecording(): void {
    this.live = false;
    const recorder = this.recorder;
    this.recorder = null;
    this.discardNext = true;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      this.discardNext = false;
    }
  }

  stopListening(): void {
    this.stopping = true;
    this.stopRecording();

    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }

    this.source?.disconnect();
    this.source = null;

    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;

    const ctx = this.ctx;
    this.ctx = null;
    if (ctx && ctx.state !== "closed") {
      void ctx.close().catch(() => undefined);
    }

    this.destinations.forEach((destination) => destination.disconnect());
    this.destinations = [];
    this.analysers = [];
    this.buffers = [];
    this.rms = [0, 0];
    this.last = 0;
  }

  destroy(): void {
    this.onRecording = undefined;
    this.onDisconnect = undefined;
    this.stopListening();
  }

  snapshot(): MeterSnapshot {
    return {
      channels: this.channels,
      rms: [this.rms[0], this.rms[1]],
      peak: [this.peak[0], this.peak[1]],
      correlation: this.correlation,
      speechSec: [this.speechSec[0], this.speechSec[1]],
      clipped: [this.clipped[0], this.clipped[1]],
      live: this.live,
    };
  }

  getStats(): SignalStats {
    return {
      speechSec: [this.speechSec[0], this.speechSec[1]],
      peak: [this.peak[0], this.peak[1]],
      clipped: [this.clipped[0], this.clipped[1]],
      correlation: this.correlation,
    };
  }

  attributeSince(from: number, to: number): ChannelReading {
    if (this.channels < 2) {
      return null;
    }
    if (to - from < 150) {
      return null;
    }

    let left = 0;
    let right = 0;
    let frames = 0;
    let overlap = 0;

    for (const frame of this.frames) {
      if (frame.t < from || frame.t > to) {
        continue;
      }
      frames += 1;
      const activeLeft = frame.l > SPEECH_RMS;
      const activeRight = frame.r > SPEECH_RMS;
      if (activeLeft) {
        left += frame.l;
      }
      if (activeRight) {
        right += frame.r;
      }
      if (activeLeft && activeRight) {
        overlap += 1;
      }
    }

    const total = left + right;
    if (frames === 0 || total < 0.15) {
      return null;
    }
    if (overlap / frames > 0.35) {
      return null;
    }

    const channel: 0 | 1 = left >= right ? 0 : 1;
    const confidence = Math.max(left, right) / total;
    if (confidence < 0.58) {
      return null;
    }

    return { channel, confidence: Math.min(0.99, confidence) };
  }

  private resetSession(): void {
    this.peak = [0, 0];
    this.speechSec = [0, 0];
    this.clipped = [0, 0];
    this.correlation = null;
    this.frames = [];
    this.rms = [0, 0];
  }

  private loop = (): void => {
    const now = performance.now();
    const dt = this.last === 0 ? 0 : Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;

    const rms: [number, number] = [0, 0];

    for (let index = 0; index < 2; index += 1) {
      const analyser = this.analysers[index];
      const buffer = this.buffers[index];
      if (!analyser || !buffer) {
        continue;
      }

      analyser.getFloatTimeDomainData(buffer);

      let sum = 0;
      let peak = 0;
      let clipped = 0;
      for (let i = 0; i < buffer.length; i += 1) {
        const sample = buffer[i];
        sum += sample * sample;
        const abs = Math.abs(sample);
        if (abs > peak) {
          peak = abs;
        }
        if (abs > 0.985) {
          clipped += 1;
        }
      }

      const value = Math.sqrt(sum / buffer.length);
      rms[index] = value;
      this.peak[index] = Math.max(peak, this.peak[index] * Math.pow(PEAK_DECAY, dt * 60));
      if (clipped > 0) {
        this.clipped[index] += clipped;
      }
      if (value > SPEECH_RMS) {
        this.speechSec[index] += dt;
      }
    }

    this.rms = rms;
    if (this.channels >= 2) {
      this.updateCorrelation();
    }

    this.frames.push({ t: now, l: rms[0], r: rms[1] });
    while (this.frames.length > 0 && this.frames[0].t < now - FRAME_WINDOW_MS) {
      this.frames.shift();
    }

    this.raf = requestAnimationFrame(this.loop);
  };

  private updateCorrelation(): void {
    const left = this.buffers[0];
    const right = this.buffers[1];
    if (!left || !right) {
      return;
    }
    if (this.rms[0] <= 0.002 || this.rms[1] <= 0.002) {
      return;
    }

    let meanLeft = 0;
    let meanRight = 0;
    for (let i = 0; i < left.length; i += 1) {
      meanLeft += left[i];
      meanRight += right[i];
    }
    meanLeft /= left.length;
    meanRight /= right.length;

    let covariance = 0;
    let varianceLeft = 0;
    let varianceRight = 0;
    for (let i = 0; i < left.length; i += 1) {
      const l = left[i] - meanLeft;
      const r = right[i] - meanRight;
      covariance += l * r;
      varianceLeft += l * l;
      varianceRight += r * r;
    }

    const denominator = Math.sqrt(varianceLeft * varianceRight);
    if (denominator < 1e-6) {
      return;
    }

    const value = Math.max(-1, Math.min(1, covariance / denominator));
    this.correlation = this.correlation == null
      ? value
      : this.correlation * 0.9 + value * 0.1;
  }
}
