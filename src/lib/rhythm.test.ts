import { describe, expect, it } from "vitest";
import { analyzeTaps } from "./rhythm";

function steady(count: number, ms: number): number[] {
  return Array.from({ length: count }, (_, i) => i * ms);
}

describe("analyzeTaps", () => {
  it("needs at least 4 taps", () => {
    expect(analyzeTaps([0, 500, 1000])).toBeNull();
  });

  it("reads a perfectly steady 110 per minute", () => {
    const stats = analyzeTaps(steady(20, 60000 / 110));
    expect(stats?.bpm).toBe(110);
    expect(stats?.consistency).toBe(100);
    expect(stats?.drift).toBe(0);
  });

  it("detects a rhythm that slows down", () => {
    const times: number[] = [0];
    for (let i = 0; i < 20; i++) {
      times.push(times[times.length - 1] + (i < 10 ? 500 : 700));
    }
    const stats = analyzeTaps(times);
    expect(stats?.drift ?? 0).toBeLessThan(0);
    expect(stats?.consistency ?? 100).toBeLessThan(100);
  });
});
