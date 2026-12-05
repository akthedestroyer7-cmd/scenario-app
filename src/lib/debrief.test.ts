import { describe, expect, it } from "vitest";
import { chokingAdult } from "@/data/scenarios/choking-adult";
import { buildDebrief, firstMilestoneSeconds } from "./debrief";
import type { Choice } from "./scenario-types";

const choice = (over: Partial<Choice>): Choice => ({
  id: "c",
  text: "t",
  quality: "best",
  feedback: "f",
  nextNodeId: "n",
  ...over,
});

describe("debrief", () => {
  it("ignores harmful choices when finding milestones", () => {
    const attempts = [
      { choice: choice({ milestone: "call-911", quality: "harmful" }), atSec: 5 },
      { choice: choice({ milestone: "call-911" }), atSec: 12 },
    ];
    expect(firstMilestoneSeconds(attempts, "call-911")).toBe(12);
  });

  it("separates critical errors from minor improvements", () => {
    const attempts = [
      { choice: choice({ id: "a", quality: "harmful" }), atSec: 1 },
      { choice: choice({ id: "b", quality: "acceptable" }), atSec: 2 },
    ];
    const result = buildDebrief(chokingAdult, attempts);
    expect(result.critical.map((c) => c.id)).toEqual(["a"]);
    expect(result.minor.map((c) => c.id)).toEqual(["b"]);
  });
});
