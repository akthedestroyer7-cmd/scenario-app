import type { ScenarioCategory, ScenarioSetting } from "./scenario-types";

export const CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  choking: "Airway",
  cardiac: "Cardiac",
  bleeding: "Bleeding",
  burns: "Burns",
  medical: "Medical",
  other: "Other",
};

export const SETTING_LABELS: Record<ScenarioSetting, string> = {
  home: "Home",
  workplace: "Workplace",
  public: "Public",
};

export const DIFFICULTY_LABELS: Record<1 | 2 | 3, string> = {
  1: "Foundational",
  2: "Moderate",
  3: "High-Pressure",
};
