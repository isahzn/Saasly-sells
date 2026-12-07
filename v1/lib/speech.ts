"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type SpeechStatus =
  | "idle"
  | "listening"
  | "restarting"
  | "blocked"
  | "offline"
  | "unsupported";

export type FinalUtterance = {
  text: string;
  at: number;
};

type RecognitionResult = {
  isFinal: boolean;
  0?: { transcript: string };
};

type RecognitionResultList = {
  length: number;
  [index: number]: RecognitionResult;
};

type RecognitionEvent = {
  resultIndex: number;
  results: RecognitionResultList;
};

type RecognitionErrorEvent = {
  error: string;
};

type RecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

type RecognitionConstructor = new () => RecognitionInstance;

const subscribeNothing = () => () => undefined;

function getConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const candidate = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null;
}

export function speechSupported(): boolean {
  return getConstructor() !== null;
}

export function useSpeechRecognition(
  active: boolean,
  onFinal: (utterance: FinalUtterance) => void,
) {
  const supported = useSyncExternalStore(
    subscribeNothing,
    speechSupported,
    () => false,
  );
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [interim, setInterim] = useState("");
  const finalRef = useRef(onFinal);

  useEffect(() => {
    finalRef.current = onFinal;
  }, [onFinal]);

  useEffect(() => {
    if (!active || !supported) {
      return;
    }

    const Constructor = getConstructor();
    if (!Constructor) {
      return;
    }

    let stopped = false;
    let cleaned = false;
    let attempts = 0;
    let timer: number | undefined;
    let recognizer: RecognitionInstance | null = null;

    const start = () => {
      if (stopped || cleaned) {
        return;
      }

      try {
        recognizer = new Constructor();
      } catch {
        return;
      }

      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = "en-US";
      recognizer.maxAlternatives = 1;

      recognizer.onstart = () => {
        if (!cleaned) {
          setInterim("");
          setStatus("listening");
        }
      };

      recognizer.onresult = (event) => {
        if (cleaned) {
          return;
        }
        let nextInterim = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          if (result.isFinal) {
            const text = result[0]?.transcript.trim() ?? "";
            if (text) {
              finalRef.current({ text, at: performance.now() });
            }
          } else {
            nextInterim += result[0]?.transcript ?? "";
          }
        }
        setInterim(nextInterim.trim());
      };

      recognizer.onerror = (event) => {
        if (cleaned) {
          return;
        }
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          stopped = true;
          setStatus("blocked");
          return;
        }
        if (event.error === "audio-capture") {
          stopped = true;
          setStatus("blocked");
          return;
        }
        if (event.error === "network") {
          setStatus("offline");
          return;
        }
        if (event.error === "no-speech" || event.error === "aborted") {
          return;
        }
        setStatus("restarting");
      };

      recognizer.onend = () => {
        recognizer = null;
        if (cleaned) {
          return;
        }
        setInterim("");
        if (stopped) {
          return;
        }
        setStatus("restarting");
        timer = window.setTimeout(start, 400);
      };

      try {
        recognizer.start();
        attempts = 0;
      } catch {
        attempts += 1;
        if (attempts >= 3) {
          stopped = true;
          setStatus("blocked");
          return;
        }
        timer = window.setTimeout(start, 800);
      }
    };

    start();

    return () => {
      cleaned = true;
      stopped = true;
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      try {
        recognizer?.abort();
      } catch {
        // The recognizer may already be stopped.
      }
    };
  }, [active, supported]);

  const effectiveStatus: SpeechStatus = active && !supported
    ? "unsupported"
    : status;

  return { status: effectiveStatus, interim };
}
