export type ChoiceQuality = "best" | "acceptable" | "harmful";

export interface Choice {
  id: string;
  text: string;
  quality: ChoiceQuality;
  feedback: string; // shown right after the learner picks this choice
  nextNodeId: string;
}

export interface SituationNode {
  kind: "situation";
  id: string;
  narrative: string;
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
}

export interface Scenario {
  id: string;
  title: string;
  category: "choking" | "cardiac" | "bleeding" | "burns" | "other";
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  skills: string[]; // used later for spaced repetition
  startNodeId: string;
  nodes: Record<string, ScenarioNode>;
  sources: SourceRef[];
  review: ReviewInfo;
}