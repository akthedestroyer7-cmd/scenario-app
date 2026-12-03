import { describe, expect, it } from "vitest";
import {
  getScenarioStatus,
  MAX_BOX,
  updateSkill,
  type ProgressMap,
  type SkillProgress,
} from "./scheduler";

const NOW = new Date("2026-12-02T12:00:00Z");
const DAY_MS = 86_400_000;

describe("updateSkill", () => {
  it("moves a brand-new skill to box 1, due in 1 day", () => {
    const result = updateSkill(undefined, true, NOW);
    expect(result.box).toBe(1);
    expect(new Date(result.dueAt).getTime()).toBe(NOW.getTime() + 1 * DAY_MS);
  });

  it("moves a skill up one box on each pass, with longer gaps", () => {
    const first = updateSkill(undefined, true, NOW);
    const second = updateSkill(first, true, NOW);
    expect(second.box).toBe(2);
    expect(new Date(second.dueAt).getTime()).toBe(NOW.getTime() + 3 * DAY_MS);
  });

  it("never goes past the top box", () => {
    let progress: SkillProgress | undefined;
    for (let i = 0; i < 20; i++) {
      progress = updateSkill(progress, true, NOW);
    }
    expect(progress?.box).toBe(MAX_BOX);
  });

  it("resets to box 0, due immediately, after a failure", () => {
    const strong = { box: 4, dueAt: NOW.toISOString(), lastPracticed: NOW.toISOString() };
    const result = updateSkill(strong, false, NOW);
    expect(result.box).toBe(0);
    expect(new Date(result.dueAt).getTime()).toBe(NOW.getTime());
  });
});

describe("getScenarioStatus", () => {
  const skills = ["a", "b"];

  it("is new when no skill has been practiced", () => {
    expect(getScenarioStatus(skills, {}, NOW)).toEqual({ kind: "new" });
  });

  it("is due when any skill is due", () => {
    const progress: ProgressMap = {
      a: { box: 2, dueAt: new Date(NOW.getTime() + 5 * DAY_MS).toISOString(), lastPracticed: NOW.toISOString() },
      b: { box: 1, dueAt: new Date(NOW.getTime() - DAY_MS).toISOString(), lastPracticed: NOW.toISOString() },
    };
    expect(getScenarioStatus(skills, progress, NOW)).toEqual({ kind: "due" });
  });

  it("is scheduled for the earliest due date when nothing is due yet", () => {
    const soon = new Date(NOW.getTime() + 2 * DAY_MS);
    const later = new Date(NOW.getTime() + 9 * DAY_MS);
    const progress: ProgressMap = {
      a: { box: 2, dueAt: later.toISOString(), lastPracticed: NOW.toISOString() },
      b: { box: 1, dueAt: soon.toISOString(), lastPracticed: NOW.toISOString() },
    };
    expect(getScenarioStatus(skills, progress, NOW)).toEqual({
      kind: "scheduled",
      dueAt: soon,
    });
  });
});
