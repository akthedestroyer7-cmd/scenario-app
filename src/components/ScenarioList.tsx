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
  MAX_BOX,
  type ProgressMap,
  type ScenarioStatus,
} from "@/lib/scheduler";

const DAY_MS = 86_400_000;

const ACCENTS: Record<
  ScenarioCategory,
  { Icon: LucideIcon; icon: string; hover: string; bar: string }
> = {
  choking: {
    Icon: Wind,
    icon: "text-cyan-400",
    hover: "hover:border-cyan-500/50 hover:shadow-[0_0_28px_-10px_rgba(6,182,212,0.6)]",
    bar: "bg-cyan-400",
  },
  cardiac: {
    Icon: HeartPulse,
    icon: "text-rose-400",
    hover: "hover:border-rose-500/50 hover:shadow-[0_0_28px_-10px_rgba(239,68,68,0.6)]",
    bar: "bg-rose-400",
  },
  bleeding: {
    Icon: Droplet,
    icon: "text-rose-400",
    hover: "hover:border-rose-500/50 hover:shadow-[0_0_28px_-10px_rgba(239,68,68,0.6)]",
    bar: "bg-rose-400",
  },
  burns: {
    Icon: Flame,
    icon: "text-amber-400",
    hover: "hover:border-amber-500/50 hover:shadow-[0_0_28px_-10px_rgba(245,158,11,0.6)]",
    bar: "bg-amber-400",
  },
  medical: {
    Icon: Activity,
    icon: "text-violet-400",
    hover: "hover:border-violet-500/50 hover:shadow-[0_0_28px_-10px_rgba(139,92,246,0.6)]",
    bar: "bg-violet-400",
  },
  other: {
    Icon: Activity,
    icon: "text-zinc-400",
    hover: "hover:border-zinc-600",
    bar: "bg-zinc-400",
  },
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

function ReadinessRing({ done, total }: { done: number; total: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const fraction = total === 0 ? 0 : done / total;
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-zinc-800" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-cyan-400 transition-all duration-500"
          strokeDasharray={`${c * fraction} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
        {done}/{total}
      </span>
    </div>
  );
}

const selectClass =
  "rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink";

function minBox(skills: string[], progress: ProgressMap): number {
  if (skills.length === 0) return 0;
  return Math.min(...skills.map((k) => progress[k]?.box ?? 0));
}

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

  const firstNew = scenarios.find((_, i) => statuses[i]?.kind === "new");
  const cta =
    dueCount > 0
      ? { href: "/rust-check", label: "Start due drill" }
      : firstNew
        ? {
            href: `/scenarios/${firstNew.id}`,
            label: runs.length === 0 ? "Start your first scenario" : "Start next scenario",
          }
        : null;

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
      {progress && now && (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <ReadinessRing done={mastered} total={scenarios.length} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {mastered} of {scenarios.length} scenarios mastered
            </p>
            <p className="text-sm text-muted">
              {dueCount > 0 ? `${dueCount} due for review` : "Nothing due right now"}
              {avg911 !== null && ` · avg ${avg911} s to get 911 called in practice`}
            </p>
          </div>
          {cta && (
            <Link
              href={cta.href}
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-zinc-950 transition hover:bg-cyan-400 active:scale-[0.98]"
            >
              {cta.label}
            </Link>
          )}
        </div>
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
        const accent = ACCENTS[s.category];
        const badge = now ? statusLabel(status, now) : null;
        const box = progress ? minBox(s.skills, progress) : 0;
        const due = status?.kind === "due";
        return (
          <Link
            key={s.id}
            href={`/scenarios/${s.id}`}
            className={`group relative block overflow-hidden rounded-2xl border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-hover ${
              due ? "border-amber-500/40" : "border-line"
            } ${accent.hover}`}
          >
            <div className="flex items-start gap-3">
              <accent.Icon
                className={`mt-0.5 h-5 w-5 shrink-0 ${accent.icon}`}
                aria-hidden
              />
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
                  {progress && (
                    <span>
                      Mastery {box}/{MAX_BOX}
                    </span>
                  )}
                </div>
              </div>
              <ArrowRight
                className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-ink"
                aria-hidden
              />
            </div>
            <div
              className="absolute inset-x-0 bottom-0 h-0.5 bg-zinc-800"
              aria-hidden
            >
              <div
                className={`h-full ${accent.bar} transition-all duration-500`}
                style={{ width: `${(box / MAX_BOX) * 100}%` }}
              />
            </div>
          </Link>
        );
      })}
    </section>
  );
}
