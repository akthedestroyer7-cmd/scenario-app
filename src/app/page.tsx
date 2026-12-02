import { chokingAdult } from "@/data/scenarios/choking-adult";
import { validateScenario } from "@/lib/scenario-engine";

export default function Home() {
  const errors = validateScenario(chokingAdult);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8">
      <h1 className="text-4xl font-bold">Emergency Skills Trainer</h1>
      <p className="text-lg text-gray-600">
        Loaded scenario: {chokingAdult.title} (
        {Object.keys(chokingAdult.nodes).length} nodes)
      </p>
      <p className="text-sm">
        Validation:{" "}
        {errors.length === 0 ? "✅ no errors" : `❌ ${errors.length} error(s)`}
      </p>
      <ul className="text-sm text-red-600">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </main>
  );
}