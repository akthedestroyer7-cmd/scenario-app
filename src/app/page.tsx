import DraftBanner from "@/components/DraftBanner";
import ScenarioList from "@/components/ScenarioList";
import { scenarios } from "@/data/scenarios";

export default function Home() {
  const hasDrafts = scenarios.some((s) => s.review.status === "draft");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Practice before you need it</h1>
        <p className="mt-2 text-muted">
          Short emergency scenarios with spaced review, so the steps are there
          when it counts.
        </p>
      </header>

      {hasDrafts && <DraftBanner />}

      <ScenarioList scenarios={scenarios} />
    </div>
  );
}
