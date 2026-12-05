import { updateSkill, type ProgressMap } from "./scheduler";

const STORAGE_KEY = "est-progress-v1";
const RUNS_KEY = "est-runs-v1";

export interface RunRecord {
  scenarioId: string;
  at: string; // ISO date
  passed: boolean;
  secondsTo911: number | null;
}

export function loadProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be full or blocked; the app should still work without it.
  }
}

export function loadRuns(): RunRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RUNS_KEY);
    return raw ? (JSON.parse(raw) as RunRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordRun(run: RunRecord): void {
  try {
    const runs = [...loadRuns(), run].slice(-200);
    window.localStorage.setItem(RUNS_KEY, JSON.stringify(runs));
  } catch {
    // ignore
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(RUNS_KEY);
  } catch {
    // ignore
  }
}

export function recordScenarioResult(
  skills: string[],
  passed: boolean,
  now: Date = new Date()
): void {
  const progress = loadProgress();
  for (const skill of skills) {
    progress[skill] = updateSkill(progress[skill], passed, now);
  }
  saveProgress(progress);
}
