export type ChoiceQuality = "best" | "acceptable" | "harmful";
export type Milestone = "recognize" | "call-911" | "first-intervention";
export type PatientSeverity = "stable" | "worsening" | "critical";
export type ScenarioCategory =
  | "choking"
  | "cardiac"
  | "bleeding"
  | "burns"
  | "medical"
  | "other";
export type ScenarioSetting = "home" | "workplace" | "public";

export interface Choice {
  id: string;
  text: string;
  quality: ChoiceQuality;
  feedback: string; // shown right after the learner picks this choice
  nextNodeId: string;
  milestone?: Milestone; // used for the debrief timeline
}

export interface PatientState {
  label: string;
  severity: PatientSeverity;
}

export interface SituationNode {
  kind: "situation";
  id: string;
  narrative: string;
  patientState?: PatientState;
  distraction?: string; // bystander noise, shown only in High-Pressure mode
  choices: Choice[];
}

export interface OutcomeNode {
  kind: "outcome";
  id: string;
  result: "good" | "poor";
  summary: string;
  keyTakeaways: string[];
}

export type ScenarioNode = SituationNode | OutcomeNode;

export interface SourceRef {
  organization: string;
  title: string;
  year?: number;
  url?: string;
}

export interface ReviewInfo {
  status: "draft" | "reviewed";
  reviewedBy?: string;
  reviewedOn?: string; // e.g. "2027-01-15"
  guidelineVersion?: string;
}

export interface Scenario {
  id: string;
  title: string;
  summary: string;
  category: ScenarioCategory;
  setting: ScenarioSetting;
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  skills: string[]; // used for spaced repetition
  startNodeId: string;
  nodes: Record<string, ScenarioNode>;
  sources: SourceRef[];
  review: ReviewInfo;
}
