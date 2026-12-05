export interface RhythmStats {
  bpm: number;
  consistency: number; // 0-100, higher means steadier
  drift: number | null; // change in BPM from the first half to the second half
}

function bpmOf(times: number[]): number {
  const span = times[times.length - 1] - times[0];
  return 60000 / (span / (times.length - 1));
}

export function analyzeTaps(times: number[]): RhythmStats | null {
  if (times.length < 4) return null;

  const intervals = times.slice(1).map((t, i) => t - times[i]);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance =
    intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
  const spread = Math.sqrt(variance) / mean;

  let drift: number | null = null;
  if (times.length >= 12) {
    const half = Math.floor(times.length / 2);
    drift = Math.round(bpmOf(times.slice(half)) - bpmOf(times.slice(0, half + 1))) || 0;
  }

  return {
    bpm: Math.round(bpmOf(times)),
    consistency: Math.max(0, Math.round((1 - spread * 2) * 100)),
    drift,
  };
}
