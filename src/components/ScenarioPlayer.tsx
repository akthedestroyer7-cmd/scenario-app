"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw } from "lucide-react";
import Debrief from "@/components/Debrief";
import DraftBanner from "@/components/DraftBanner";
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

const STABILITY: Record<
  PatientSeverity,
  { width: string; color: string; label: string }
> = {
  stable: { width: "85%", color: "bg-emerald-400", label: "Stable" },
  worsening: { width: "50%", color: "bg-amber-400", label: "Worsening" },
  critical: { width: "20%", color: "bg-rose-500", label: "Critical" },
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
  const [paused, setPaused] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const continueRef = useRef<HTMLButtonElement>(null);

  const node = scenario.nodes[nodeId];
  // The clock only runs while you are deciding, not while you read feedback.
  const running = node.kind === "situation" && picked === null && !paused;
  const worsened =
    mode.worsenAfterSec !== null && running && idle >= mode.worsenAfterSec;

  const state = node.kind === "situation" ? node.patientState : undefined;
  const severity: PatientSeverity | undefined = worsened
    ? "critical"
    : state?.severity;
  const stability = severity ? STABILITY[severity] : null;

  // Hide the site navigation while a scenario is running.
  useEffect(() => {
    document.body.dataset.hud = "true";
    return () => {
      delete document.body.dataset.hud;
    };
  }, []);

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
    if (node.kind !== "situation" || paused) return;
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
    if (picked || paused || choice.id === hintedOutId) return;
    setPicked(choice);
    setAttempts((prev) => [...prev, { choice, atSec: elapsed, nodeId }]);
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
    if (next.kind === "outcome" && !replaying) {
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

  function handleReplay(targetNodeId: string) {
    setReplaying(true);
    setNodeId(targetNodeId);
    setPicked(null);
    setIdle(0);
    setHintedOutId(null);
    setPaused(false);
  }

  function handleRestart() {
    setNodeId(scenario.startNodeId);
    setPicked(null);
    setAttempts([]);
    setElapsed(0);
    setIdle(0);
    setHesitations(0);
    setHintedOutId(null);
    setPaused(false);
    setReplaying(false);
  }

  const isSituation = node.kind === "situation";

  const topBar = (
    <div className="space-y-3">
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
            {isSituation && !running ? " (paused)" : ""}
          </span>
          {isSituation && settings.mode !== "high-pressure" && (
            <button
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 hover:text-ink active:scale-[0.98]"
            >
              {paused ? (
                <Play className="h-4 w-4" aria-hidden />
              ) : (
                <Pause className="h-4 w-4" aria-hidden />
              )}
              {paused ? "Resume" : "Pause"}
            </button>
          )}
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 hover:text-ink active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Restart
          </button>
        </div>
      </div>

      {isSituation && stability && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted">
            <span>Patient stability</span>
            <span>{worsened ? "Critical" : stability.label}</span>
          </div>
          <div
            role="img"
            aria-label={`Patient stability: ${stability.label}`}
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${stability.color} ${
                worsened ? "pulse-alert" : ""
              }`}
              style={{ width: worsened ? "10%" : stability.width }}
            />
          </div>
        </div>
      )}

      <h1 className="text-xl font-bold">{scenario.title}</h1>
      {scenario.review.status === "draft" && <DraftBanner />}
    </div>
  );

  const disclaimer = (
    <p className="text-xs text-muted">
      Educational practice only. In a real emergency, call your local
      emergency number.
    </p>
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
          replaying={replaying}
          onRestart={handleRestart}
          onReplay={handleReplay}
        />
        {disclaimer}
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-label="Scenario">
      {settings.mode === "high-pressure" && severity === "critical" && (
        <div
          aria-hidden
          className="pulse-alert pointer-events-none fixed inset-0 z-30 shadow-[inset_0_0_140px_rgba(239,68,68,0.28)]"
        />
      )}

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

      {paused && (
        <p
          role="status"
          className="rounded-lg border border-line bg-zinc-900/60 px-3 py-2 text-sm text-muted"
        >
          Paused. The clock is stopped. Choose Resume to continue.
        </p>
      )}

      <div className="space-y-3" role="group" aria-label="Your actions">
        {node.choices.map((choice, index) => {
          const isPicked = picked?.id === choice.id;
          const hintedOut = hintedOutId === choice.id;
          return (
            <button
              key={choice.id}
              onClick={() => handleChoose(choice)}
              disabled={picked !== null || hintedOut || paused}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition active:scale-[0.98] ${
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
                className="rounded-lg border border-line px-4 py-2 font-medium transition hover:bg-surface-hover active:scale-[0.98]"
              >
                Try this step again
              </button>
            )}
            <button
              ref={continueRef}
              onClick={handleContinue}
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-zinc-950 transition hover:bg-cyan-400 active:scale-[0.98]"
            >
              {picked.quality === "harmful" ? "See what happens" : "Continue"}
            </button>
          </div>
        </div>
      )}

      {disclaimer}
    </section>
  );
}
