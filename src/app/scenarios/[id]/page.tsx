import { notFound } from "next/navigation";
import DraftBanner from "@/components/DraftBanner";
import ScenarioPlayer from "@/components/ScenarioPlayer";
import { getScenarioById, scenarios } from "@/data/scenarios";
import { CATEGORY_LABELS, SETTING_LABELS } from "@/lib/categories";
import { validateScenario } from "@/lib/scenario-engine";

export function generateStaticParams() {
  return scenarios.map((s) => ({ id: s.id }));
}

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scenario = getScenarioById(id);

  if (!scenario) notFound();

  const errors = validateScenario(scenario);
  const { review } = scenario;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">{scenario.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {CATEGORY_LABELS[scenario.category]} ·{" "}
          {SETTING_LABELS[scenario.setting]} · about {scenario.estimatedMinutes}{" "}
          minutes
        </p>
      </header>

      {review.status === "draft" && <DraftBanner />}

      {errors.length > 0 ? (
        <ul className="text-rose-400">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : (
        <ScenarioPlayer scenario={scenario} />
      )}

      <details className="rounded-xl border border-line bg-surface p-4 text-sm">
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
    </div>
  );
}
