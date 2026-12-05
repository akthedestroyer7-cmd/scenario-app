"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProgress, recordScenarioResult } from "@/lib/progress-store";
import type { Choice, Scenario, SituationNode } from "@/lib/scenario-types";
import { getScenarioStatus } from "@/lib/scheduler";

interface Question {
  scenario: Scenario;
  node: SituationNode;
}

export default function RustCheck({ scenarios }: { scenarios: Scenario[] }) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const [bestCount, setBestCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const progress = loadProgress();
    const now = new Date();
    const due = scenarios.filter(
      (s) => getScenarioStatus(s.skills, progress, now).kind === "due"
    );
    const list: Question[] = [];
    for (const scenario of due) {
      for (const node of Object.values(scenario.nodes)) {
        // High-stakes decisions are the ones tied to a milestone.
        if (node.kind === "situation" && node.choices.some((c) => c.milestone)) {
          list.push({ scenario, node });
        }
      }
    }
    setQuestions(list.slice(0, 5));
  }, [scenarios]);

  function handleChoose(choice: Choice) {
    if (picked || !questions) return;
    setPicked(choice);
    if (choice.quality === "best") {
      setBestCount((c) => c + 1);
    } else {
      setMissed((m) => [...m, questions[index].scenario.id]);
    }
  }

  function handleNext() {
    if (!questions) return;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const ids = new Set(questions.map((q) => q.scenario.id));
    for (const scenario of scenarios.filter((s) => ids.has(s.id))) {
      recordScenarioResult(scenario.skills, !missed.includes(scenario.id));
    }
    setDone(true);
  }

  if (questions === null) {
    return <p className="text-muted">Loading…</p>;
  }

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Rust check</h1>
        <p className="text-muted">
          Nothing is due right now. Come back when a scenario shows &quot;Due
          for review&quot;.
        </p>
        <Link href="/" className="text-sky-400 hover:underline">
          Back to scenarios
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Rust check done</h1>
        <p className="text-muted">
          {bestCount} of {questions.length} best choices. Your review schedule
          has been updated.
        </p>
        <Link href="/" className="text-sky-400 hover:underline">
          Back to scenarios
        </Link>
      </div>
    );
  }

  const { scenario, node } = questions[index];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Rust check</h1>
        <p className="text-sm text-muted">
          Question {index + 1} of {questions.length} · {scenario.title}
        </p>
      </header>

      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <p className="text-sm text-muted">Context: {scenario.summary}</p>
        <p className="text-lg leading-relaxed">{node.narrative}</p>
      </div>

      <div className="space-y-3">
        {node.choices.map((choice) => (
          <button
            key={choice.id}
            onClick={() => handleChoose(choice)}
            disabled={picked !== null}
            className={`w-full rounded-xl border p-4 text-left transition ${
              picked?.id === choice.id
                ? choice.quality === "best"
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : choice.quality === "acceptable"
                    ? "border-amber-500/60 bg-amber-500/10"
                    : "border-rose-500/60 bg-rose-500/10"
                : "border-line bg-surface hover:bg-surface-hover disabled:opacity-50"
            }`}
          >
            {choice.text}
          </button>
        ))}
      </div>

      {picked && (
        <div role="status" className="space-y-3 rounded-xl border border-line bg-surface p-4">
          <p className="text-muted">{picked.feedback}</p>
          <button
            onClick={handleNext}
            className="rounded-lg bg-sky-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-sky-400"
          >
            {index + 1 < questions.length ? "Next" : "Finish"}
          </button>
        </div>
      )}
    </div>
  );
}
