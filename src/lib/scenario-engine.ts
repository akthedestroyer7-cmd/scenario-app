import type { Scenario } from "./scenario-types";

function findReachableNodes(scenario: Scenario): Set<string> {
  const seen = new Set<string>();
  const stack = [scenario.startNodeId];

  while (stack.length > 0) {
    const id = stack.pop();
    if (id === undefined || seen.has(id)) continue;

    const node = scenario.nodes[id];
    if (!node) continue;

    seen.add(id);
    if (node.kind === "situation") {
      for (const choice of node.choices) {
        stack.push(choice.nextNodeId);
      }
    }
  }

  return seen;
}

export function validateScenario(scenario: Scenario): string[] {
  const errors: string[] = [];

  if (!scenario.nodes[scenario.startNodeId]) {
    errors.push(`Start node "${scenario.startNodeId}" does not exist.`);
  }

  for (const [key, node] of Object.entries(scenario.nodes)) {
    if (node.id !== key) {
      errors.push(`Node key "${key}" does not match its id "${node.id}".`);
    }

    if (node.kind === "situation") {
      if (node.choices.length < 2) {
        errors.push(`Node "${node.id}" needs at least 2 choices.`);
      }
      if (!node.choices.some((c) => c.quality === "best")) {
        errors.push(`Node "${node.id}" has no "best" choice.`);
      }
      for (const choice of node.choices) {
        if (!scenario.nodes[choice.nextNodeId]) {
          errors.push(
            `Choice "${choice.id}" in "${node.id}" points to missing node "${choice.nextNodeId}".`
          );
        }
      }
    }
  }

  if (!Object.values(scenario.nodes).some((n) => n.kind === "outcome")) {
    errors.push("Scenario has no outcome node.");
  }

  if (
    scenario.review.status === "reviewed" &&
    (!scenario.review.reviewedBy || !scenario.review.reviewedOn)
  ) {
    errors.push('A "reviewed" scenario must name who reviewed it and when.');
  }

  const reachable = findReachableNodes(scenario);
  for (const id of Object.keys(scenario.nodes)) {
    if (!reachable.has(id)) {
      errors.push(`Node "${id}" is unreachable from the start.`);
    }
  }

  return errors;
}
