"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import Debrief from "@/components/Debrief";
import { useSettings } from "@/components/SettingsProvider";
import { firstMilestoneSeconds, type Attempt } from "@/lib/debrief";
import { recordRun, recordScenarioResult } from "@/lib/progress-store";
import type {
  Choice,
  ChoiceQuality,
  PatientSeverity,
  Scenario,
} from "@/lib/scenario-types";
import { MODE_INFO } from "@/lib/settings";

const severityStyles: Record<PatientSeverity, string> = {
  stable: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  worsening: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  critical: "border-rose-500/40 bg-rose-500/10 text-rose-200",
};

const qualityStyles: Record<ChoiceQuality, string> = {
  best: "border-emerald-500/60 bg-emerald-500/10",
  acceptable: "border-amber-500/60 bg-amber-500/10",
  harmful: "border-rose-500/60 bg-rose-500/10",
};

const qualityLabels: Record<ChoiceQuality, string> = {
  best: "Best choice",
  acceptable: "Acceptable, but not ideal",
  harmful: "Harmful",
};

function formatTime(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function ScenarioPlayer({ scenario }: { scenario: Scenario }) {
  const { settings } = useSettings();
  const mode = MODE_INFO[settings.mode];

  const [nodeId, setNodeId] = useState(scenario.startNodeId);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [idle, setIdle] = useState(0);
  const [hesitations, setHesitations] = useState(0);
  const [hintedOutId, setHintedOutId] = useState<string | null>(null);
  const continueRef = useRef<HTMLButtonElement>(null);

  const node = scenario.nodes[nodeId];
  // The clock only runs while you are deciding, not while you read feedback.
  const running = node.kind === "situation" && picked === null;
  const worsened =
    mode.worsenAfterSec !== null && running && idle >= mode.worsenAfterSec;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setElapsed((e) => e + 1);
      setIdle((i) => i + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  // Keys 1-9 choose an action.
  useEffect(() => {
    if (node.kind !== "situation") return;
    const choices = node.choices;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < choices.length) {
        handleChoose(choices[index]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // After answering, move focus to the Continue button so Enter works.
  useEffect(() => {
    if (picked) continueRef.current?.focus();
  }, [picked]);

  function handleChoose(choice: Choice) {
    if (picked || choice.id === hintedOutId) return;
    setPicked(choice);
    setAttempts((prev) => [...prev, { choice, atSec: elapsed }]);
    if (worsened) setHesitations((h) => h + 1);
  }

  function handleHint() {
    if (node.kind !== "situation") return;
    const bad = node.choices.find((c) => c.quality === "harmful");
    if (bad) setHintedOutId(bad.id);
  }

  function handleRetry() {
    setPicked(null);
    setIdle(0);
  }

  function handleContinue() {
    if (!picked) return;
    const next = scenario.nodes[picked.nextNodeId];
    if (next.kind === "outcome") {
      const passed = attempts.every((a) => a.choice.quality !== "harmful");
      recordScenarioResult(scenario.skills, passed);
      recordRun({
        scenarioId: scenario.id,
        at: new Date().toISOString(),
        passed,
        secondsTo911: firstMilestoneSeconds(attempts, "call-911"),
      });
    }
    setNodeId(picked.nextNodeId);
    setPicked(null);
    setIdle(0);
    setHintedOutId(null);
  }

  function handleRestart() {
    setNodeId(scenario.startNodeId);
    setPicked(null);
    setAttempts([]);
    setElapsed(0);
    setIdle(0);
    setHesitations(0);
    setHintedOutId(null);
  }

  const topBar = (
    <div className="flex items-center justify-between gap-3">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Exit
      </Link>
      <div className="flex items-center gap-4 text-sm text-muted">
        <span className="tabular-nums" aria-label="Response time">
          {formatTime(elapsed)}
          {node.kind === "situation" && !running ? " (paused)" : ""}
        </span>
        <button
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 hover:text-ink"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Restart
        </button>
      </div>
    </div>
  );

  if (node.kind === "outcome") {
    return (
      <section className="space-y-5" aria-label="Scenario debrief">
        {topBar}
        <Debrief
          scenario={scenario}
          outcome={node}
          attempts={attempts}
          hesitations={hesitations}
          onRestart={handleRestart}
        />
      </section>
    );
  }

  const state = node.patientState;
  const severity: PatientSeverity | undefined = worsened
    ? "critical"
    : state?.severity;

  return (
    <section className="space-y-5" aria-label="Scenario">
      {topBar}

      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5">
        {state && severity && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-lg border px-3 py-2 text-sm ${severityStyles[severity]} ${
              worsened ? "pulse-alert" : ""
            }`}
          >
            <span className="font-semibold">Patient: </span>
            {state.label}
            {worsened && (
              <span className="font-semibold">
                {" "}
                · Condition worsening. Act now.
              </span>
            )}
          </div>
        )}

        {mode.showDistractions && node.distraction && (
          <p className="rounded-lg border border-line bg-zinc-900/60 px-3 py-2 text-sm text-muted">
            <span className="font-semibold text-ink">Noise: </span>
            {node.distraction}
          </p>
        )}

        <p className="text-lg leading-relaxed">{node.narrative}</p>
      </div>

      <div className="space-y-3" role="group" aria-label="Your actions">
        {node.choices.map((choice, index) => {
          const isPicked = picked?.id === choice.id;
          const hintedOut = hintedOutId === choice.id;
          return (
            <button
              key={choice.id}
              onClick={() => handleChoose(choice)}
              disabled={picked !== null || hintedOut}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                isPicked
                  ? qualityStyles[choice.quality]
                  : "border-line bg-surface hover:border-zinc-600 hover:bg-surface-hover disabled:opacity-50"
              }`}
            >
              <kbd className="mt-0.5 rounded border border-line px-1.5 text-xs text-muted">
                {index + 1}
              </kbd>
              <span className={hintedOut ? "line-through" : ""}>
                {choice.text}
              </span>
              {hintedOut && (
                <span className="ml-auto shrink-0 text-xs text-muted">
                  Hint: not a good idea
                </span>
              )}
            </button>
          );
        })}
        {mode.showHints && !picked && hintedOutId === null && (
          <button
            onClick={handleHint}
            className="text-sm text-sky-400 hover:underline"
          >
            Show a hint
          </button>
        )}
      </div>

      {picked && (
        <div
          role="status"
          className="space-y-3 rounded-xl border border-line bg-surface p-4"
        >
          <p className="font-semibold">{qualityLabels[picked.quality]}</p>
          <p className="text-muted">{picked.feedback}</p>
          <div className="flex flex-wrap gap-3">
            {picked.quality === "harmful" && (
              <button
                onClick={handleRetry}
                className="rounded-lg border border-line px-4 py-2 font-medium hover:bg-surface-hover"
              >
                Try this step again
              </button>
            )}
            <button
              ref={continueRef}
              onClick={handleContinue}
              className="rounded-lg bg-sky-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-sky-400"
            >
              {picked.quality === "harmful" ? "See what happens" : "Continue"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
