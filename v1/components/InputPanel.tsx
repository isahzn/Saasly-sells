"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { TextAreaField } from "@/components/Field";
import { Meter } from "@/components/Meter";
import type { MeterSnapshot } from "@/lib/audio/engine";
import type { AudioSettings } from "@/lib/types";

export type InputState = "idle" | "starting" | "ready" | "error";

const CHECKS = [
  "Phone audio is routed into this laptop.",
  "Both voices are audible here.",
  "No echo or feedback.",
  "No other app is holding the input.",
];

type Props = {
  devices: MediaDeviceInfo[];
  selectedId: string;
  onSelect: (deviceId: string) => void;
  state: InputState;
  error: string;
  onCheck: () => void;
  settings: AudioSettings | null;
  meter: MeterSnapshot | null;
  defaultDeviceId: string | null;
  speechOk: boolean | null;
  transcriptionMode: "server" | "browser" | "checking";
  routingNotes: string;
  onRoutingNotes: (value: string) => void;
};

function correlationLabel(value: number | null): string {
  if (value == null) {
    return "Waiting for both channels";
  }
  const finding = value > 0.92
    ? "dual-mono"
    : value < 0.4
      ? "separate"
      : "partly shared";
  return `${value.toFixed(2)} · ${finding}`;
}

export function InputPanel({
  devices,
  selectedId,
  onSelect,
  state,
  error,
  onCheck,
  settings,
  meter,
  defaultDeviceId,
  speechOk,
  transcriptionMode,
  routingNotes,
  onRoutingNotes,
}: Props) {
  const [checks, setChecks] = useState<boolean[]>(() => CHECKS.map(() => false));

  const selectedDevice = devices.find((device) => device.deviceId === selectedId);
  const selectedLabel = selectedDevice?.label
    || (selectedId ? "the selected input" : "System default");
  const defaultLabel = devices.find((device) => device.deviceId === defaultDeviceId)?.label
    || "the system default";
  const mismatch = Boolean(
    selectedId && defaultDeviceId && selectedId !== defaultDeviceId,
  );

  const processing = settings
    ? [
      settings.echoCancellation ? "echo cancellation" : "",
      settings.noiseSuppression ? "noise suppression" : "",
      settings.autoGainControl ? "AGC" : "",
    ].filter(Boolean)
    : [];

  const stateLabel = state === "ready"
    ? "Open"
    : state === "starting"
      ? "Opening"
      : state === "error"
        ? "Error"
        : "Closed";

  const correlation = meter?.correlation ?? null;
  const dualMono = correlation != null && correlation > 0.92;
  const checkedCount = checks.filter(Boolean).length;

  const transcriptionNote = transcriptionMode === "browser"
    ? speechOk
      ? mismatch
        ? `The transcript follows ${defaultLabel}, not ${selectedLabel}. Set ${selectedLabel} as the system default, or the transcript will not match this audio.`
        : "The transcript follows the system default input."
      : "This browser has no live transcript. Audio and meters still work."
    : null;

  const toggleCheck = (index: number) => {
    setChecks((current) => current.map((value, i) => (i === index ? !value : value)));
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-medium">Input</h2>
        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.04em] text-faint">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              state === "ready"
                ? "bg-accent"
                : state === "error"
                  ? "bg-white"
                  : "bg-white/25"
            }`}
            aria-hidden
          />
          {stateLabel}
        </span>
      </div>

      <label htmlFor="input-device" className="mt-6 block text-[13px] text-muted">
        Audio device
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <select
          id="input-device"
          className="field min-w-0 flex-1"
          value={selectedId}
          onChange={(event) => onSelect(event.target.value)}
          disabled={state === "starting"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "input-error" : undefined}
        >
          <option value="">System default</option>
          {devices.map((device, index) => (
            <option key={device.deviceId || `device-${index}`} value={device.deviceId}>
              {device.label || `Input ${index + 1}`}
            </option>
          ))}
        </select>
        <Button
          onClick={onCheck}
          disabled={state === "starting"}
          className="shrink-0"
        >
          {state === "starting"
            ? "Checking"
            : state === "ready"
              ? "Check again"
              : "Check input"}
        </Button>
      </div>
      <p className="mt-2.5 text-xs leading-5 text-faint">
        Best case: the phone arrives as a stereo input and each side lands on its own channel.
      </p>

      {error ? (
        <p
          id="input-error"
          role="alert"
          className="mt-3 rounded-lg border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-5 text-text"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 border-t border-line-soft pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[13px] text-muted">Live level</p>
          {settings?.channelCount === 2 ? (
            <span className="meta">L/R {correlationLabel(correlation)}</span>
          ) : null}
        </div>
        {settings && meter ? (
          <div
            className={`mt-4 grid gap-5 ${
              settings.channelCount === 2 ? "sm:grid-cols-2" : ""
            }`}
          >
            <Meter
              label={settings.channelCount === 2 ? "Channel 1" : "Channel 1 · mono"}
              rms={meter.rms[0]}
              peak={meter.peak[0]}
              clipped={meter.clipped[0]}
            />
            {settings.channelCount === 2 ? (
              <Meter
                label="Channel 2"
                rms={meter.rms[1]}
                peak={meter.peak[1]}
                clipped={meter.clipped[1]}
              />
            ) : null}
          </div>
        ) : (
          <p className="mt-3 max-w-sm text-xs leading-5 text-faint">
            Check the input to open the device and see both channels.
          </p>
        )}
      </div>

      {settings ? (
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line-soft pt-5">
          <div className="col-span-2">
            <dt className="meta">Device</dt>
            <dd className="mt-1 truncate text-[12px] text-text/85">
              {settings.deviceLabel}
            </dd>
          </div>
          <div>
            <dt className="meta">Channels</dt>
            <dd className="mt-1 font-mono text-[12px] text-text/85">
              {settings.channelCount === 2 ? "2 · stereo" : "1 · mono"}
            </dd>
          </div>
          <div>
            <dt className="meta">Rate</dt>
            <dd className="mt-1 font-mono text-[12px] text-text/85">
              {settings.sampleRate} Hz
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="meta">Processing</dt>
            <dd className="mt-1 font-mono text-[12px] leading-5 text-text/85">
              {processing.length > 0 ? processing.join(", ") : "bypassed"}
            </dd>
          </div>
          {settings.channelCount === 2 ? (
            <div className="col-span-2">
              <dt className="meta">Channel match</dt>
              <dd
                className={`mt-1 font-mono text-[12px] ${
                  dualMono ? "text-text" : "text-muted"
                }`}
              >
                {correlationLabel(correlation)}
              </dd>
              {dualMono ? (
                <p className="mt-1 text-[11px] leading-5 text-faint">
                  Both channels carry the same mix. Treat speaker labels as unverified.
                </p>
              ) : null}
            </div>
          ) : null}
        </dl>
      ) : null}

      {settings && processing.length > 0 ? (
        <p className="mt-4 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-3 text-xs leading-5 text-muted">
          Chrome applied processing despite the bypass request. It can collapse a
          stereo route. Note it in the routing notes and retest if the match looks wrong.
        </p>
      ) : null}

      {transcriptionNote ? (
        <p className="mt-4 rounded-lg border border-line-soft bg-black/30 px-3.5 py-3 text-xs leading-5 text-faint">
          {transcriptionNote}
        </p>
      ) : null}

      <details className="group mt-6 border-t border-line-soft pt-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] text-muted [&::-webkit-details-marker]:hidden">
          <span>Routing checklist</span>
          <span className="meta">{checkedCount}/4</span>
        </summary>
        <ul className="mt-3 grid gap-1.5">
          {CHECKS.map((label, index) => (
            <li key={label}>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-md px-1 py-1.5 text-xs leading-5 text-muted hover:text-text">
                <input
                  type="checkbox"
                  checked={checks[index] ?? false}
                  onChange={() => toggleCheck(index)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                />
                <span>{label}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <TextAreaField
            id="routing-notes"
            label="Routing notes"
            rows={3}
            placeholder="USB-C from iPhone. Phone volume 70%. Bluetooth HFP sounded mono."
            value={routingNotes}
            onChange={(event) => onRoutingNotes(event.target.value)}
          />
        </div>
      </details>
    </div>
  );
}
