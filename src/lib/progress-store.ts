import { updateSkill, type ProgressMap } from "./scheduler";

const STORAGE_KEY = "est-progress-v1";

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

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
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
