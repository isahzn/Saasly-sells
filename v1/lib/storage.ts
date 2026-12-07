import { computeVerdict } from "@/lib/report";
import type { SavedTestSummary, TestReport } from "@/lib/types";

const KEY = "saasly.audioTests.v1";
const LIMIT = 20;
const EMPTY: TestReport[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: TestReport[] = EMPTY;

function parse(raw: string | null): TestReport[] {
  if (!raw) {
    return EMPTY;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return EMPTY;
    }
    return parsed.filter((item): item is TestReport => {
      return typeof item === "object"
        && item !== null
        && "id" in item
        && "startedAt" in item
        && "transcript" in item
        && Array.isArray(item.transcript);
    });
  } catch {
    return EMPTY;
  }
}

function rawValue(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeTests(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      cachedRaw = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getTestsSnapshot(): TestReport[] {
  if (typeof window === "undefined") {
    return EMPTY;
  }
  const raw = rawValue();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedList = parse(raw);
  }
  return cachedList;
}

export function getServerTestsSnapshot(): TestReport[] {
  return EMPTY;
}

export function listTests(): TestReport[] {
  return [...getTestsSnapshot()].sort(
    (a, b) => b.startedAt.localeCompare(a.startedAt),
  );
}

export function getTest(id: string): TestReport | null {
  return getTestsSnapshot().find((report) => report.id === id) ?? null;
}

export function saveTest(report: TestReport): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const all = getTestsSnapshot().filter((item) => item.id !== report.id);
    all.unshift(report);
    window.localStorage.setItem(KEY, JSON.stringify(all.slice(0, LIMIT)));
    cachedRaw = null;
    emit();
  } catch {
    // Storage can be full or blocked; the live report still works.
  }
}

export function clearTests(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(KEY);
    cachedRaw = null;
    emit();
  } catch {
    // Nothing to clear.
  }
}

export function summarizeTests(reports: TestReport[]): SavedTestSummary[] {
  return reports.map((report) => ({
    id: report.id,
    startedAt: report.startedAt,
    deviceLabel: report.settings.deviceLabel,
    durationSec: report.durationSec,
    verdict: computeVerdict(report).level,
  }));
}
