import ScenarioPlayer from "@/components/ScenarioPlayer";
import { chokingAdult } from "@/data/scenarios/choking-adult";
import { validateScenario } from "@/lib/scenario-engine";

export default function Home() {
  const errors = validateScenario(chokingAdult);

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header>
        <h1 className="text-3xl font-bold">Emergency Skills Trainer</h1>
        <p className="text-gray-500">{chokingAdult.title}</p>
      </header>

      {chokingAdult.review.status === "draft" && (
        <p className="rounded-lg border border-amber-500 bg-amber-500/15 p-3 text-sm">
          Draft content for development only. Not yet reviewed by a certified
          instructor. Do not rely on it for real emergencies.
        </p>
      )}

      {errors.length > 0 ? (
        <ul className="text-red-500">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : (
        <ScenarioPlayer scenario={chokingAdult} />
      )}
    </main>
  );
}