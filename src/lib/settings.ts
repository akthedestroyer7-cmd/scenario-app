export type Mode = "guided" | "standard" | "high-pressure";

export interface Settings {
  mode: Mode;
  reducedMotion: boolean;
  sound: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: "standard",
  reducedMotion: false,
  sound: false,
};

export const MODE_INFO: Record<
  Mode,
  {
    label: string;
    blurb: string;
    worsenAfterSec: number | null;
    showHints: boolean;
    showDistractions: boolean;
  }
> = {
  guided: {
    label: "Foundational (guided)",
    blurb: "Hints available and no time pressure. Best for learning the steps.",
    worsenAfterSec: null,
    showHints: true,
    showDistractions: false,
  },
  standard: {
    label: "Moderate (standard)",
    blurb: "The patient gets worse if you hesitate for about 30 seconds.",
    worsenAfterSec: 30,
    showHints: false,
    showDistractions: false,
  },
  "high-pressure": {
    label: "High-Pressure",
    blurb: "Fast deterioration, noisy bystanders, and no hints.",
    worsenAfterSec: 12,
    showHints: false,
    showDistractions: true,
  },
};
