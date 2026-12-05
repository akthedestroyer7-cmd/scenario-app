export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = INTERVAL_DAYS.length - 1;
const DAY_MS = 86_400_000;

export interface SkillProgress {
  box: number;
  dueAt: string; // ISO date string
  lastPracticed: string; // ISO date string
}

export type ProgressMap = Record<string, SkillProgress>;

export type ScenarioStatus =
  | { kind: "new" }
  | { kind: "due" }
  | { kind: "scheduled"; dueAt: Date };

export function updateSkill(
  prev: SkillProgress | undefined,
  passed: boolean,
  now: Date
): SkillProgress {
  const currentBox = prev?.box ?? 0;
  const box = passed ? Math.min(currentBox + 1, MAX_BOX) : 0;
  const dueAt = new Date(now.getTime() + INTERVAL_DAYS[box] * DAY_MS);
  return {
    box,
    dueAt: dueAt.toISOString(),
    lastPracticed: now.toISOString(),
  };
}

export function getScenarioStatus(
  skills: string[],
  progress: ProgressMap,
  now: Date
): ScenarioStatus {
  const entries = skills
    .map((skill) => progress[skill])
    .filter((p): p is SkillProgress => p !== undefined);

  if (entries.length === 0) return { kind: "new" };

  const earliest = Math.min(...entries.map((p) => new Date(p.dueAt).getTime()));
  if (earliest <= now.getTime()) return { kind: "due" };

  return { kind: "scheduled", dueAt: new Date(earliest) };
}

// A scenario counts as "mastered" once every skill in it has been passed
// three times in a row (box 3 or higher, i.e. a 7-day review interval).
export function isMastered(skills: string[], progress: ProgressMap): boolean {
  return skills.length > 0 && skills.every((s) => (progress[s]?.box ?? 0) >= 3);
}
