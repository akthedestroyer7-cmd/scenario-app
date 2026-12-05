"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  Droplet,
  Flame,
  HeartPulse,
  Wind,
  type LucideIcon,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  SETTING_LABELS,
} from "@/lib/categories";
import { loadProgress, loadRuns, type RunRecord } from "@/lib/progress-store";
import type {
  Scenario,
  ScenarioCategory,
  ScenarioSetting,
} from "@/lib/scenario-types";
import {
  getScenarioStatus,
  isMastered,
  type ProgressMap,
  type ScenarioStatus,
} from "@/lib/scheduler";

const DAY_MS = 86_400_000;

const ICONS: Record<ScenarioCategory, { Icon: LucideIcon; color: string }> = {
  choking: { Icon: Wind, color: "text-sky-400" },
  cardiac: { Icon: HeartPulse, color: "text-rose-400" },
  bleeding: { Icon: Droplet, color: "text-rose-400" },
  burns: { Icon: Flame, color: "text-amber-400" },
  medical: { Icon: Activity, color: "text-sky-400" },
  other: { Icon: Activity, color: "text-zinc-400" },
};

type StatusFilter = "all" | "new" | "due" | "practiced";

function statusLabel(status: ScenarioStatus | null, now: Date) {
  if (!status) return null;
  if (status.kind === "new") return { text: "New", tone: "bg-sky-500/15 text-sky-300" };
  if (status.kind === "due")
    return { text: "Due for review", tone: "bg-amber-500/15 text-amber-300" };
  const days = Math.ceil((status.dueAt.getTime() - now.getTime()) / DAY_MS);
  return {
    text: days <= 1 ? "Review tomorrow" : `Review in ${days} days`,
    tone: "bg-zinc-800/80 text-zinc-400",
  };
}

function Pill({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${tone}`}>{children}</span>
  );
}

function DifficultyBars({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`w-1 rounded-sm ${
              n === 1 ? "h-2" : n === 2 ? "h-3" : "h-4"
            } ${n <= level ? "bg-zinc-300" : "bg-zinc-700"}`}
          />
        ))}
      </span>
      <span>{DIFFICULTY_LABELS[level]}</span>
    </span>
  );
}

const selectClass =
  "rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink";

export default function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  const [data, setData] = useState<{
    progress: ProgressMap;
    runs: RunRecord[];
    now: Date;
  } | null>(null);
  const [category, setCategory] = useState<ScenarioCategory | "all">("all");
  const [setting, setSetting] = useState<ScenarioSetting | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    setData({ progress: loadProgress(), runs: loadRuns(), now: new Date() });
  }, []);

  const now = data?.now ?? null;
  const progress = data?.progress ?? null;
  const runs = data?.runs ?? [];

  const statuses = scenarios.map((s) =>
    progress && now ? getScenarioStatus(s.skills, progress, now) : null
  );
  const dueCount = statuses.filter((st) => st?.kind === "due").length;

  const mastered = progress
    ? scenarios.filter((s) => isMastered(s.skills, progress)).length
    : 0;
  const times = runs
    .map((r) => r.secondsTo911)
    .filter((t): t is number => t !== null)
    .slice(-10);
  const avg911 = times.length
    ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
    : null;
  const nextScenario =
    scenarios.find((_, i) => statuses[i]?.kind === "due") ??
    scenarios.find((_, i) => statuses[i]?.kind === "new") ??
    null;

  const categories = Array.from(new Set(scenarios.map((s) => s.category)));
  const settings = Array.from(new Set(scenarios.map((s) => s.setting)));

  const visible = scenarios
    .map((s, i) => ({ s, status: statuses[i] }))
    .filter(({ s, status }) => {
      if (category !== "all" && s.category !== category) return false;
      if (setting !== "all" && s.setting !== setting) return false;
      if (statusFilter !== "all" && status) {
        if (statusFilter === "practiced") return status.kind !== "new";
        return status.kind === statusFilter;
      }
      return true;
    });

  return (
    <section className="space-y-4">
      {runs.length > 0 && (
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs text-muted">Scenarios mastered</p>
            <p className="mt-1 text-lg font-semibold">
              {mastered} / {scenarios.length}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs text-muted">Avg time to 911</p>
            <p className="mt-1 text-lg font-semibold">
              {avg911 === null ? "—" : `${avg911} s`}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs text-muted">Next drill</p>
            {nextScenario ? (
              <Link
                href={`/scenarios/${nextScenario.id}`}
                className="mt-1 block truncate font-semibold text-sky-400 hover:underline"
              >
                {nextScenario.title}
              </Link>
            ) : (
              <p className="mt-1 font-semibold">All caught up</p>
            )}
          </div>
        </div>
      )}

      {dueCount > 0 && (
        <Link
          href="/rust-check"
          className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 transition hover:bg-surface-hover"
        >
          <span>
            <span className="block font-semibold">Rust check · about 60 seconds</span>
            <span className="block text-sm text-muted">
              {dueCount} {dueCount === 1 ? "scenario is" : "scenarios are"} due.
              Practice only the highest-stakes decisions.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        </Link>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-xl font-semibold">Scenarios</h2>
        <select
          aria-label="Filter by category"
          className={selectClass}
          value={category}
          onChange={(e) => setCategory(e.target.value as ScenarioCategory | "all")}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by setting"
          className={selectClass}
          value={setting}
          onChange={(e) => setSetting(e.target.value as ScenarioSetting | "all")}
        >
          <option value="all">All settings</option>
          {settings.map((s) => (
            <option key={s} value={s}>
              {SETTING_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          className={selectClass}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          <option value="all">Any status</option>
          <option value="new">New</option>
          <option value="due">Due</option>
          <option value="practiced">Practiced</option>
        </select>
      </div>

      {visible.length === 0 && (
        <p className="text-sm text-muted">No scenarios match these filters.</p>
      )}

      {visible.map(({ s, status }) => {
        const { Icon, color } = ICONS[s.category];
        const badge = now ? statusLabel(status, now) : null;
        return (
          <Link
            key={s.id}
            href={`/scenarios/${s.id}`}
            className="group block rounded-2xl border border-line bg-surface p-4 transition hover:border-zinc-600 hover:bg-surface-hover"
          >
            <div className="flex items-start gap-3">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-hidden />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{s.title}</h3>
                  {s.review.status === "reviewed" && s.review.reviewedBy ? (
                    <Pill tone="bg-emerald-500/15 text-emerald-300">Reviewed</Pill>
                  ) : (
                    <Pill tone="bg-zinc-800/80 text-zinc-400">Draft</Pill>
                  )}
                  {s.review.guidelineVersion && (
                    <Pill tone="bg-zinc-800/80 text-zinc-400">
                      {s.review.guidelineVersion}
                    </Pill>
                  )}
                  {badge && <Pill tone={badge.tone}>{badge.text}</Pill>}
                </div>
                <p className="text-sm text-muted">{s.summary}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span>{CATEGORY_LABELS[s.category]}</span>
                  <span>{SETTING_LABELS[s.setting]}</span>
                  <span>{s.estimatedMinutes} min</span>
                  <DifficultyBars level={s.difficulty} />
                </div>
              </div>
              <ArrowRight
                className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-ink"
                aria-hidden
              />
            </div>
          </Link>
        );
      })}
    </section>
  );
}
