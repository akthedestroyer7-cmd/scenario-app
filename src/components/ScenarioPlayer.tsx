"use client";

import { useState } from "react";
import type { Scenario, Choice, ChoiceQuality } from "@/lib/scenario-types";

const qualityStyles: Record<ChoiceQuality, string> = {
  best: "border-green-500 bg-green-500/15",
  acceptable: "border-amber-500 bg-amber-500/15",
  harmful: "border-red-500 bg-red-500/15",
};

const qualityLabels: Record<ChoiceQuality, string> = {
  best: "Best choice",
  acceptable: "Acceptable, but not ideal",
  harmful: "Harmful",
};

export default function ScenarioPlayer({ scenario }: { scenario: Scenario }) {
  const [nodeId, setNodeId] = useState(scenario.startNodeId);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [history, setHistory] = useState<Choice[]>([]);

  const node = scenario.nodes[nodeId];

  function handleChoose(choice: Choice) {
    if (picked) return; // already answered this step
    setPicked(choice);
    setHistory([...history, choice]);
  }

  function handleContinue() {
    if (!picked) return;
    setNodeId(picked.nextNodeId);
    setPicked(null);
  }

  function handleRetry() {
    setPicked(null);
  }

  function handleRestart() {
    setNodeId(scenario.startNodeId);
    setPicked(null);
    setHistory([]);
  }

  // ---- Ending screen ----
  if (node.kind === "outcome") {
    const bestCount = history.filter((c) => c.quality === "best").length;
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">
          {node.result === "good" ? "Well done" : "Let's review"}
        </h2>
        <p>{node.summary}</p>
        <p className="font-semibold">
          Best choices: {bestCount} of {history.length}
        </p>
        <div>
          <h3 className="font-semibold">Key takeaways</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {node.keyTakeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <button
          onClick={handleRestart}
          className="rounded-lg bg-teal-600 px-4 py-2 font-semibold text-white hover:bg-teal-700"
        >
          Try again
        </button>
      </div>
    );
  }

  // ---- Situation screen ----
  return (
    <div className="space-y-4">
      <p className="text-lg">{node.narrative}</p>

      <div className="space-y-3">
        {node.choices.map((choice) => {
          const isPicked = picked?.id === choice.id;
          return (
            <button
              key={choice.id}
              onClick={() => handleChoose(choice)}
              disabled={picked !== null}
              className={`w-full rounded-lg border p-4 text-left transition ${
                isPicked
                  ? qualityStyles[choice.quality]
                  : "border-gray-500/40 hover:border-teal-500 disabled:opacity-50"
              }`}
            >
              {choice.text}
            </button>
          );
        })}
      </div>

        {picked && (
        <div className="space-y-3">
          <p className="font-semibold">{qualityLabels[picked.quality]}</p>
          <p>{picked.feedback}</p>
          <div className="flex flex-wrap gap-3">
            {picked.quality === "harmful" && (
              <button
                onClick={handleRetry}
                className="rounded-lg border border-teal-500 px-4 py-2 font-semibold hover:bg-teal-500/10"
              >
                Try this step again
              </button>
            )}
            <button
              onClick={handleContinue}
              className="rounded-lg bg-teal-600 px-4 py-2 font-semibold text-white hover:bg-teal-700"
            >
              {picked.quality === "harmful" ? "See what happens" : "Continue"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}