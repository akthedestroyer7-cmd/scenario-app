import Link from "next/link";
import type { ReactNode } from "react";
import { buildDebrief, type Attempt } from "@/lib/debrief";
import type { OutcomeNode, Scenario } from "@/lib/scenario-types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 rounded-2xl border border-line bg-surface p-5">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export default function Debrief({
  scenario,
  outcome,
  attempts,
  hesitations,
  replaying,
  onRestart,
  onReplay,
}: {
  scenario: Scenario;
  outcome: OutcomeNode;
  attempts: Attempt[];
  hesitations: number;
  replaying: boolean;
  onRestart: () => void;
  onReplay: (nodeId: string) => void;
}) {
  const { timeline } = buildDebrief(scenario, attempts);
  const critical = attempts.filter((a) => a.choice.quality === "harmful");
  const minor = attempts.filter((a) => a.choice.quality === "acceptable");
  const { review } = scenario;

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-2xl font-bold">
          {outcome.result === "good" ? "Well done" : "Let's review"}
        </h2>
        <p className="text-muted">{outcome.summary}</p>
        {replaying && (
          <p className="text-sm text-muted">
            This was a replay of one decision, so it was not added to your
            review schedule.
          </p>
        )}
      </div>

      {timeline.length > 0 && (
        <Section title="Timeline">
          <ul className="space-y-1 text-sm">
            {timeline.map((row) => (
              <li key={row.milestone} className="flex justify-between gap-4">
                <span>{row.label}</span>
                <span className="tabular-nums text-muted">
                  {row.seconds === null ? "Not reached" : `${row.seconds} s`}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">
            Practice timing only, not a benchmark. The clock pauses while you
            read feedback.
          </p>
        </Section>
      )}

      <Section title="Life-safety errors">
        {critical.length === 0 ? (
          <p className="text-sm text-muted">None this run.</p>
        ) : (
          <ul className="space-y-4 text-sm">
            {critical.map((a, i) => {
              const target = a.nodeId;
              return (
                <li key={`${a.choice.id}-${i}`} className="space-y-1">
                  <p className="font-medium text-rose-300">{a.choice.text}</p>
                  <p className="text-muted">{a.choice.feedback}</p>
                  {target && (
                    <button
                      onClick={() => onReplay(target)}
                      className="text-sky-400 hover:underline"
                    >
                      Replay this decision
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {minor.length > 0 && (
        <Section title="Efficiency improvements">
          <ul className="space-y-3 text-sm">
            {minor.map((a, i) => (
              <li key={`${a.choice.id}-${i}`}>
                <p className="font-medium text-amber-300">{a.choice.text}</p>
                <p className="text-muted">{a.choice.feedback}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {hesitations > 0 && (
        <p className="text-sm text-muted">
          You hesitated long enough for the patient to worsen on {hesitations}{" "}
          {hesitations === 1 ? "step" : "steps"}.
        </p>
      )}

      <Section title="Why this matters">
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          {outcome.keyTakeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Section>

      <details className="rounded-2xl border border-line bg-surface p-4 text-sm">
        <summary className="cursor-pointer font-medium">
          Sources and review
        </summary>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
          {scenario.sources.map((s) => (
            <li key={s.title}>
              {s.organization}: {s.title}
              {s.year ? ` (${s.year})` : ""}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted">
          {review.status === "reviewed" && review.reviewedBy
            ? `Reviewed by ${review.reviewedBy}${
                review.reviewedOn ? ` on ${review.reviewedOn}` : ""
              }.`
            : "Not yet reviewed by a certified instructor."}
        </p>
      </details>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={onRestart}
          className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-zinc-950 transition hover:bg-cyan-400 active:scale-[0.98]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-line px-4 py-2 font-medium transition hover:bg-surface-hover active:scale-[0.98]"
        >
          All scenarios
        </Link>
      </div>
    </div>
  );
}
