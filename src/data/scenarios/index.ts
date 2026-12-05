import type { Scenario } from "@/lib/scenario-types";
import { anaphylaxis } from "./anaphylaxis";
import { cardiacCollapse } from "./cardiac-collapse";
import { chokingAdult } from "./choking-adult";
import { severeBleeding } from "./severe-bleeding";
import { strokeFast } from "./stroke-fast";

export const scenarios: Scenario[] = [
  chokingAdult,
  cardiacCollapse,
  severeBleeding,
  anaphylaxis,
  strokeFast,
];

export function getScenarioById(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}
