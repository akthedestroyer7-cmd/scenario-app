import type { Choice, Milestone, Scenario } from "./scenario-types";

export interface Attempt {
  choice: Choice;
  atSec: number;
  nodeId?: string;
}

export const MILESTONES: Milestone[] = [
  "recognize",
  "call-911",
  "first-intervention",
];

export const MILESTONE_LABELS: Record<Milestone, string> = {
  recognize: "Recognized the emergency",
  "call-911": "Got 911 called",
  "first-intervention": "First critical action",
};

export function firstMilestoneSeconds(
  attempts: Attempt[],
  milestone: Milestone
): number | null {
  const hit = attempts.find(
    (a) => a.choice.milestone === milestone && a.choice.quality !== "harmful"
  );
  return hit ? hit.atSec : null;
}

export function buildDebrief(scenario: Scenario, attempts: Attempt[]) {
  const available = new Set<Milestone>();
  for (const node of Object.values(scenario.nodes)) {
    if (node.kind === "situation") {
      for (const choice of node.choices) {
        if (choice.milestone) available.add(choice.milestone);
      }
    }
  }

  return {
    timeline: MILESTONES.filter((m) => available.has(m)).map((m) => ({
      milestone: m,
      label: MILESTONE_LABELS[m],
      seconds: firstMilestoneSeconds(attempts, m),
    })),
    critical: attempts
      .filter((a) => a.choice.quality === "harmful")
      .map((a) => a.choice),
    minor: attempts
      .filter((a) => a.choice.quality === "acceptable")
      .map((a) => a.choice),
  };
}
