"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Scenario } from "@/lib/scenario-types";
import {
  getScenarioStatus,
  type ProgressMap,
  type ScenarioStatus,
} from "@/lib/scheduler";
import { clearProgress, loadProgress } from "@/lib/progress-store";

const DAY_MS = 86_400_000;

function difficultyDots(level: 1 | 2 | 3) {
  return "●".repeat(level) + "○".repeat(3 - level);
}

function statusBadge(status: ScenarioStatus, now: Date) {
  if (status.kind === "new") {
    return { text: "New", style: "bg-teal-500/20" };
  }
  if (status.kind === "due") {
    return { text: "Due for review", style: "bg-coral-500/20 bg-orange-500/25" };
  }
  const days = Math.ceil((status.dueAt.getTime() - now.getTime()) / DAY_MS);
  return {
    text: days <= 1 ? "Review tomorrow" : `Review in ${days} days`,
    style: "bg-gray-500/20",
  };
}

export default function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  const [progress, setProgress] = useState<ProgressMap | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const now = new Date();
  const statuses = scenarios.map((s) =>
    progress ? getScenarioStatus(s.skills, progress, now) : null
  );
  const dueCount = statuses.filter((st) => st?.kind === "due").length;

  function handleReset() {
    clearProgress();
    setProgress({});
  }

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-semibold">Scenarios</h2>
        {progress !== null && (
          <p className="text-sm text-gray-500">
            {dueCount > 0
              ? `${dueCount} due for review`
              : "Nothing due right now"}
          </p>
        )}
      </div>

      {scenarios.map((s, i) => {
        const status = statuses[i];
        const badge = status ? statusBadge(status, now) : null;
        return (
          <Link
            key={s.id}
            href={`/scenarios/${s.id}`}
            className="block rounded-lg border border-gray-500/40 p-4 transition hover:border-teal-500"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <div className="flex gap-2">
                {s.review.status === "draft" && (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs">
                    Draft
                  </span>
                )}
                {badge && (
                  <span className={`rounded px-2 py-0.5 text-xs ${badge.style}`}>
                    {badge.text}
                  </span>
                )}
              </div>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {s.category} · {s.estimatedMinutes} min · difficulty{" "}
              {difficultyDots(s.difficulty)}
            </p>
          </Link>
        );
      })}

      <button
        onClick={handleReset}
        className="text-sm text-gray-500 underline hover:text-gray-300"
      >
        Reset my progress
      </button>
    </section>
  );
}