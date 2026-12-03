import Link from "next/link";
import { notFound } from "next/navigation";
import DraftBanner from "@/components/DraftBanner";
import ScenarioPlayer from "@/components/ScenarioPlayer";
import { getScenarioById, scenarios } from "@/data/scenarios";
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

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <Link href="/" className="text-sm text-teal-500 hover:underline">
        ← All scenarios
      </Link>

      <header>
        <h1 className="text-3xl font-bold">{scenario.title}</h1>
        <p className="text-gray-500">About {scenario.estimatedMinutes} minutes</p>
      </header>

      {scenario.review.status === "draft" && <DraftBanner />}

      {errors.length > 0 ? (
        <ul className="text-red-500">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : (
        <ScenarioPlayer scenario={scenario} />
      )}
    </main>
  );
}
