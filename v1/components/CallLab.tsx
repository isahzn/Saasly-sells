"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BrandHeader } from "@/components/BrandHeader";
import { LiveScreen } from "@/components/LiveScreen";
import { ReportScreen } from "@/components/ReportScreen";
import { SetupScreen } from "@/components/SetupScreen";
import type { InputState } from "@/components/InputPanel";
import { getDefaultInputId } from "@/lib/audio/default-input";
import { AudioEngine, type MeterSnapshot } from "@/lib/audio/engine";
import { clock, uid } from "@/lib/format";
import { micErrorMessage } from "@/lib/mic-errors";
import { computeVerdict, countWords } from "@/lib/report";
import {
  speechSupported,
  useSpeechRecognition,
  type FinalUtterance,
} from "@/lib/speech";
import {
  clearTests,
  getServerTestsSnapshot,
  getTest,
  getTestsSnapshot,
  saveTest,
  subscribeTests,
  summarizeTests,
} from "@/lib/storage";
import {
  LocalTranscriptionSession,
  type ChunkTranscript,
  type SessionUpdate,
} from "@/lib/transcription/local-session";
import type { TranscriptionStatus } from "@/lib/transcription/types";
import type {
  Answers,
  AudioSettings,
  ChannelMap,
  Moment,
  Speaker,
  TestReport,
  TranscriptLine,
} from "@/lib/types";

type Phase = "setup" | "live" | "report";

const subscribeNothing = () => () => undefined;

export function CallLab() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [inputState, setInputState] = useState<InputState>("idle");
  const [inputError, setInputError] = useState("");
  const [settings, setSettings] = useState<AudioSettings | null>(null);
  const [meter, setMeter] = useState<MeterSnapshot | null>(null);
  const [defaultDeviceId, setDefaultDeviceId] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<TranscriptionStatus | null>(null);

  const [prospect, setProspect] = useState("");
  const [company, setCompany] = useState("");
  const [offer, setOffer] = useState("");
  const [routingNotes, setRoutingNotes] = useState("");
  const [consentAck, setConsentAck] = useState(false);
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [notes, setNotes] = useState("");
  const [channelMap, setChannelMap] = useState<ChannelMap>(["you", "them"]);
  const [elapsed, setElapsed] = useState(0);
  const [disconnected, setDisconnected] = useState(false);
  const [audio, setAudio] = useState<{ blob: Blob; url: string } | null>(null);
  const [report, setReport] = useState<TestReport | null>(null);
  const [fromHistory, setFromHistory] = useState(false);
  const [serverUpdate, setServerUpdate] = useState<SessionUpdate | null>(null);
  const [finishing, setFinishing] = useState(false);

  const tests = useSyncExternalStore(
    subscribeTests,
    getTestsSnapshot,
    getServerTestsSnapshot,
  );
  const saved = useMemo(() => summarizeTests(tests), [tests]);
  const speechOk = useSyncExternalStore(
    subscribeNothing,
    speechSupported,
    () => null,
  );

  const engineRef = useRef<AudioEngine | null>(null);
  const startedPerfRef = useRef(0);
  const startedEpochRef = useRef("");
  const lastFinalRef = useRef(0);
  const mapRef = useRef<ChannelMap>(["you", "them"]);
  const phaseRef = useRef<Phase>("setup");
  const defaultIdRef = useRef<string | null>(null);
  const audioRef = useRef<{ blob: Blob; url: string } | null>(null);
  const transcriptRef = useRef<TranscriptLine[]>([]);
  const settingsRef = useRef<AudioSettings | null>(null);
  const sessionRef = useRef<LocalTranscriptionSession | null>(null);
  const serverMetaRef = useRef<{ provider: string; model: string } | null>(null);
  const finishingRef = useRef(false);
  const endTokenRef = useRef(0);

  useEffect(() => {
    const engine = new AudioEngine();
    engine.onRecording = (blob, url) => {
      if (phaseRef.current === "setup") {
        URL.revokeObjectURL(url);
        return;
      }
      setAudio((previous) => {
        if (previous) {
          URL.revokeObjectURL(previous.url);
        }
        return { blob, url };
      });
    };
    engine.onDisconnect = () => {
      if (phaseRef.current === "live") {
        setDisconnected(true);
      } else {
        setInputState("error");
        setInputError("Input disconnected. Check the route and open the input again.");
      }
    };
    engineRef.current = engine;

    return () => {
      sessionRef.current?.abort();
      sessionRef.current = null;
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    mapRef.current = channelMap;
  }, [channelMap]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        URL.revokeObjectURL(audioRef.current.url);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/transcribe", { signal: AbortSignal.timeout(8000) })
      .then((response) => response.json())
      .then((data: TranscriptionStatus) => {
        if (!cancelled) {
          setTranscription(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTranscription({
            available: false,
            provider: "none",
            label: "Browser speech",
            model: null,
            detail: "The local transcription route is unreachable. Using browser speech.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices(all.filter((device) => device.kind === "audioinput"));
    } catch {
      // Device labels stay unavailable until permission is granted.
    }
  }, []);

  useEffect(() => {
    const media = navigator.mediaDevices;
    if (!media) {
      return;
    }
    let cancelled = false;
    const load = () => {
      void media.enumerateDevices()
        .then((all) => {
          if (!cancelled) {
            setDevices(all.filter((device) => device.kind === "audioinput"));
          }
        })
        .catch(() => undefined);
    };
    const timer = window.setTimeout(load, 0);
    const onChange = () => load();
    media.addEventListener("devicechange", onChange);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      media.removeEventListener("devicechange", onChange);
    };
  }, []);

  useEffect(() => {
    if (inputState !== "ready") {
      return;
    }
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      if (engine) {
        setMeter(engine.snapshot());
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [inputState]);

  useEffect(() => {
    if (phase !== "live") {
      return;
    }
    const timer = window.setInterval(() => {
      setElapsed(Math.max(0, (performance.now() - startedPerfRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase]);

  const beginListening = useCallback(async (deviceId: string) => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    setInputState("starting");
    setInputError("");
    setMeter(null);
    setDisconnected(false);

    try {
      const next = await engine.listen(deviceId || null);
      setSettings(next);
      settingsRef.current = next;
      setInputState("ready");
      await refreshDevices();

      if (defaultIdRef.current == null) {
        const id = await getDefaultInputId();
        if (id) {
          defaultIdRef.current = id;
          setDefaultDeviceId(id);
        }
      }
    } catch (error) {
      setSettings(null);
      settingsRef.current = null;
      setMeter(null);
      setInputState("error");
      setInputError(micErrorMessage(error));
    }
  }, [refreshDevices]);

  const handleSelect = useCallback((deviceId: string) => {
    setSelectedId(deviceId);
    if (inputState === "ready" || inputState === "error") {
      void beginListening(deviceId);
    }
  }, [beginListening, inputState]);

  const appendLine = useCallback((line: TranscriptLine) => {
    transcriptRef.current = [...transcriptRef.current, line];
    setTranscript(transcriptRef.current);
  }, []);

  const mutateTranscript = useCallback((
    updater: (lines: TranscriptLine[]) => TranscriptLine[],
  ) => {
    transcriptRef.current = updater(transcriptRef.current);
    setTranscript(transcriptRef.current);
  }, []);

  const handleFinal = useCallback((utterance: FinalUtterance) => {
    const engine = engineRef.current;
    if (!engine || phaseRef.current !== "live") {
      return;
    }

    const since = Math.max(lastFinalRef.current, utterance.at - 6000);
    const reading = engine.attributeSince(since, utterance.at);
    lastFinalRef.current = utterance.at;

    const speaker: Speaker = reading
      ? mapRef.current[reading.channel]
      : "unlabeled";

    appendLine({
      id: uid(),
      at: Math.max(0, (utterance.at - startedPerfRef.current) / 1000),
      text: utterance.text,
      speaker,
      confidence: reading ? reading.confidence : null,
      mislabeled: false,
    });
  }, [appendLine]);

  const handleServerText = useCallback((result: ChunkTranscript) => {
    if (phaseRef.current !== "live") {
      return;
    }
    const stereo = settingsRef.current?.channelCount === 2;
    appendLine({
      id: uid(),
      at: result.at,
      text: result.text,
      speaker: stereo ? mapRef.current[result.channel] : "unlabeled",
      confidence: null,
      mislabeled: false,
    });
    serverMetaRef.current = { provider: result.provider, model: result.model };
  }, [appendLine]);

  const handleServerUpdate = useCallback((update: SessionUpdate) => {
    setServerUpdate(update);
    if (update.provider && update.model) {
      serverMetaRef.current = {
        provider: update.provider,
        model: update.model,
      };
    }
  }, []);

  const serverMode = transcription?.available === true;
  const browserMode = transcription !== null && !serverMode;
  const { status, interim } = useSpeechRecognition(
    phase === "live" && browserMode,
    handleFinal,
  );

  const startTest = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || !settings || !consentAck || transcription === null) {
      return;
    }

    if (audioRef.current) {
      URL.revokeObjectURL(audioRef.current.url);
      audioRef.current = null;
    }

    setAudio(null);
    setReport(null);
    setFromHistory(false);
    transcriptRef.current = [];
    setTranscript([]);
    setMoments([]);
    setNotes("");
    setElapsed(0);
    setDisconnected(false);
    setConsentConfirmed(false);
    setChannelMap(["you", "them"]);
    mapRef.current = ["you", "them"];
    settingsRef.current = settings;
    setInputError("");
    setServerUpdate(null);
    serverMetaRef.current = null;
    finishingRef.current = false;

    try {
      engine.startRecording();
    } catch (error) {
      setInputError(micErrorMessage(error));
      return;
    }

    const started = performance.now();
    startedPerfRef.current = started;
    lastFinalRef.current = started;
    startedEpochRef.current = new Date().toISOString();

    if (serverMode) {
      const session = new LocalTranscriptionSession({
        channels: settings.channelCount,
        getChannelStream: (channel) => engine.getChannelStream(channel),
        getSpeechSeconds: (channel) => engine.getSpeechSeconds(channel),
        onText: handleServerText,
        onUpdate: handleServerUpdate,
        language: "en",
      });
      try {
        session.start(started);
        sessionRef.current = session;
      } catch (error) {
        engine.stopListening();
        setSettings(null);
        settingsRef.current = null;
        setInputState("error");
        setInputError(
          error instanceof Error
            ? error.message
            : "Local transcription could not start.",
        );
        return;
      }
    }

    setPhase("live");
  }, [
    consentAck,
    handleServerText,
    handleServerUpdate,
    serverMode,
    settings,
    transcription,
  ]);

  const endTest = useCallback(() => {
    if (finishingRef.current) {
      return;
    }
    const engine = engineRef.current;
    if (!engine || !settings) {
      return;
    }

    finishingRef.current = true;
    const token = endTokenRef.current + 1;
    endTokenRef.current = token;
    const durationSec = Math.max(
      0,
      (performance.now() - startedPerfRef.current) / 1000,
    );
    const stats = engine.getStats();
    const session = sessionRef.current;
    sessionRef.current = null;
    const consented = consentConfirmed;

    const finish = async () => {
      if (session) {
        if (consented) {
          setFinishing(true);
          await session.stop();
          if (endTokenRef.current !== token) {
            return;
          }
        } else {
          session.abort();
        }
      }

      if (endTokenRef.current !== token) {
        return;
      }

      if (consented) {
        engine.stopListening();
      } else {
        engine.discardRecording();
        engine.stopListening();
      }

      const lines = transcriptRef.current;
      const transcriptionMeta = consented
        ? serverMode
          ? serverMetaRef.current
          : speechOk
            ? { provider: "browser", model: "SpeechRecognition" }
            : null
        : null;

      setReport({
        id: uid(),
        startedAt: startedEpochRef.current || new Date().toISOString(),
        durationSec,
        prospect: prospect.trim(),
        company: company.trim(),
        offer: offer.trim(),
        consent: consented,
        settings,
        channelMap,
        transcript: lines,
        moments,
        notes,
        routingNotes,
        stats,
        answers: { bothSides: "unchecked", separation: "unchecked" },
        words: countWords(lines),
        transcription: transcriptionMeta,
      });
      setInputState("idle");
      setMeter(null);
      setDisconnected(false);
      setFinishing(false);
      finishingRef.current = false;
      setPhase("report");
    };

    void finish();
  }, [
    channelMap,
    company,
    consentConfirmed,
    moments,
    notes,
    offer,
    prospect,
    routingNotes,
    serverMode,
    settings,
    speechOk,
  ]);

  const discardTest = useCallback(() => {
    const engine = engineRef.current;
    endTokenRef.current += 1;
    sessionRef.current?.abort();
    sessionRef.current = null;
    finishingRef.current = false;
    engine?.discardRecording();
    engine?.stopListening();

    if (audioRef.current) {
      URL.revokeObjectURL(audioRef.current.url);
      audioRef.current = null;
    }

    setAudio(null);
    transcriptRef.current = [];
    setTranscript([]);
    setMoments([]);
    setNotes("");
    setElapsed(0);
    setReport(null);
    setPhase("setup");
    setInputState("idle");
    setMeter(null);
    setDisconnected(false);
    setConsentConfirmed(false);
    setConsentAck(false);
    setFinishing(false);
    setServerUpdate(null);
  }, []);

  const confirmConsent = useCallback(() => {
    setConsentConfirmed(true);
  }, []);

  const markMoment = useCallback(() => {
    if (phaseRef.current !== "live") {
      return;
    }
    const at = Math.max(0, (performance.now() - startedPerfRef.current) / 1000);
    setMoments((current) => [...current, { at, label: "" }]);
    setNotes((current) => {
      const newline = current && !current.endsWith("\n") ? "\n" : "";
      return `${current}${newline}[${clock(at)}] `;
    });
  }, []);

  const cycleSpeaker = useCallback((id: string) => {
    mutateTranscript((current) => current.map((line) => {
      if (line.id !== id) {
        return line;
      }
      const next: Speaker = line.speaker === "you"
        ? "them"
        : line.speaker === "them"
          ? "unlabeled"
          : "you";
      return { ...line, speaker: next, confidence: null };
    }));
  }, [mutateTranscript]);

  const toggleFlag = useCallback((id: string) => {
    mutateTranscript((current) => current.map((line) => (
      line.id === id ? { ...line, mislabeled: !line.mislabeled } : line
    )));
  }, [mutateTranscript]);

  const updateChannelMap = useCallback((map: ChannelMap) => {
    setChannelMap(map);
    mapRef.current = map;
  }, []);

  const setAnswers = useCallback((answers: Answers) => {
    setReport((current) => (current ? { ...current, answers } : current));
  }, []);

  const setReportNotes = useCallback((value: string) => {
    setReport((current) => (current ? { ...current, notes: value } : current));
  }, []);

  const setReportRoutingNotes = useCallback((value: string) => {
    setReport((current) => (current ? { ...current, routingNotes: value } : current));
  }, []);

  const openSaved = useCallback((id: string) => {
    const stored = getTest(id);
    if (!stored) {
      return;
    }
    if (audioRef.current) {
      URL.revokeObjectURL(audioRef.current.url);
      audioRef.current = null;
    }
    setAudio(null);
    setReport(stored);
    setFromHistory(true);
    setPhase("report");
  }, []);

  const clearSaved = useCallback(() => {
    if (!window.confirm("Delete all saved tests? Audio was never stored.")) {
      return;
    }
    clearTests();
  }, []);

  const newTest = useCallback(() => {
    endTokenRef.current += 1;
    if (audioRef.current) {
      URL.revokeObjectURL(audioRef.current.url);
      audioRef.current = null;
    }
    setAudio(null);
    setReport(null);
    setFromHistory(false);
    setPhase("setup");
    setConsentAck(false);
    setConsentConfirmed(false);
    transcriptRef.current = [];
    setTranscript([]);
    setMoments([]);
    setNotes("");
    setElapsed(0);
    setChannelMap(["you", "them"]);
    mapRef.current = ["you", "them"];
    setInputState("idle");
    setSettings(null);
    settingsRef.current = null;
    setMeter(null);
    setDisconnected(false);
    setInputError("");
    setServerUpdate(null);
    setFinishing(false);
    finishingRef.current = false;
  }, []);

  useEffect(() => {
    if (phase !== "report" || !report || !report.consent) {
      return;
    }
    const timer = window.setTimeout(() => {
      saveTest(report);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [phase, report]);

  if (phase === "report" && report) {
    return (
      <>
        <BrandHeader />
        <ReportScreen
          report={report}
          verdict={computeVerdict(report)}
          audio={audio}
          fromHistory={fromHistory}
          onAnswers={setAnswers}
          onNotes={setReportNotes}
          onRoutingNotes={setReportRoutingNotes}
          onNew={newTest}
        />
      </>
    );
  }

  if (phase === "live") {
    return (
      <LiveScreen
        prospect={prospect}
        company={company}
        elapsed={elapsed}
        transcript={transcript}
        interim={interim}
        speechStatus={status}
        transcription={
          serverMode
            ? {
              label: transcription?.label ?? "Local transcription",
              model: transcription?.model ?? null,
              pending: serverUpdate?.pending ?? 0,
              latencyMs: serverUpdate?.latencyMs ?? null,
              error: serverUpdate?.error ?? null,
            }
            : null
        }
        finishing={finishing}
        meter={meter}
        settings={settings}
        channelMap={channelMap}
        onChannelMap={updateChannelMap}
        onCycleSpeaker={cycleSpeaker}
        onToggleFlag={toggleFlag}
        moments={moments}
        notes={notes}
        onNotes={setNotes}
        onMark={markMoment}
        onEnd={endTest}
        disconnected={disconnected}
        consentConfirmed={consentConfirmed}
        onConfirmConsent={confirmConsent}
        onDiscard={discardTest}
      />
    );
  }

  return (
    <>
      <BrandHeader />
      <SetupScreen
        prospect={prospect}
        company={company}
        offer={offer}
        onProspect={setProspect}
        onCompany={setCompany}
        onOffer={setOffer}
        consentAck={consentAck}
        onConsentAck={setConsentAck}
        devices={devices}
        selectedId={selectedId}
        onSelect={handleSelect}
        inputState={inputState}
        inputError={inputError}
        onCheck={() => void beginListening(selectedId)}
        settings={settings}
        meter={meter}
        defaultDeviceId={defaultDeviceId}
        speechOk={speechOk}
        transcription={transcription}
        routingNotes={routingNotes}
        onRoutingNotes={setRoutingNotes}
        onStart={startTest}
        saved={saved}
        onOpenSaved={openSaved}
        onClearSaved={clearSaved}
      />
    </>
  );
}
