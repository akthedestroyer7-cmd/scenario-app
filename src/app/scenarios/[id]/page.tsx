import Link from "next/link";
import { notFound } from "next/navigation";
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

  if (errors.length > 0) {
    return (
      <div className="space-y-3">
        <Link href="/" className="text-sm text-sky-400 hover:underline">
          ← All scenarios
        </Link>
        <ul className="text-rose-400">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>
    );
  }

  return <ScenarioPlayer scenario={scenario} />;
}
