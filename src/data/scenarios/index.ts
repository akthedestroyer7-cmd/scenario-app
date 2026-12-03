import type { Scenario } from "@/lib/scenario-types";
import { chokingAdult } from "./choking-adult";
import { cardiacCollapse } from "./cardiac-collapse";

export const scenarios: Scenario[] = [chokingAdult, cardiacCollapse];

export function getScenarioById(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}
