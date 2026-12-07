"use client";

import { LiveScreen } from "@/components/LiveScreen";
import { PreviewBadge } from "@/app/preview/preview-badge";
import {
  PREVIEW_MOMENTS,
  PREVIEW_SETTINGS,
  PREVIEW_TRANSCRIPT,
} from "@/app/preview/data";

const noop = () => undefined;

export default function PreviewLivePage() {
  return (
    <>
      <LiveScreen
        prospect="Dana Whitfield"
        company="Acme Logistics"
        elapsed={252}
        transcript={PREVIEW_TRANSCRIPT}
        interim="so the intake team ends up re-keying it"
        speechStatus="listening"
        transcription={{
          label: "Parakeet TDT · local",
          model: "parakeet-tdt-0.6b-v3",
          pending: 1,
          latencyMs: 1811,
          error: null,
        }}
        finishing={false}
        meter={{
          channels: 2,
          rms: [0.08, 0.17],
          peak: [0.54, 0.41],
          correlation: 0.07,
          speechSec: [61.4, 78.9],
          clipped: [0, 0],
          live: true,
        }}
        settings={PREVIEW_SETTINGS}
        channelMap={["you", "them"]}
        onChannelMap={noop}
        onCycleSpeaker={noop}
        onToggleFlag={noop}
        moments={PREVIEW_MOMENTS}
        notes={"[00:19] First objection. Asked where it drops instead of pitching.\n[00:31] Handoff gap. Offer a 20-minute audit."}
        onNotes={noop}
        onMark={noop}
        onEnd={noop}
        disconnected={false}
        consentConfirmed
        onConfirmConsent={noop}
        onDiscard={noop}
      />
      <PreviewBadge />
    </>
  );
}
