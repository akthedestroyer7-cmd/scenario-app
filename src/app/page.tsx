import Link from "next/link";
import DraftBanner from "@/components/DraftBanner";
import { scenarios } from "@/data/scenarios";

function difficultyDots(level: 1 | 2 | 3) {
  return "●".repeat(level) + "○".repeat(3 - level);
}

export default function Home() {
  const hasDrafts = scenarios.some((s) => s.review.status === "draft");

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header>
        <h1 className="text-4xl font-bold">Emergency Skills Trainer</h1>
        <p className="mt-2 text-lg text-gray-500">
          Practice what to do before you ever need to do it.
        </p>
      </header>

      {hasDrafts && <DraftBanner />}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Scenarios</h2>
        {scenarios.map((s) => (
          <Link
            key={s.id}
            href={`/scenarios/${s.id}`}
            className="block rounded-lg border border-gray-500/40 p-4 transition hover:border-teal-500"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">{s.title}</h3>
              {s.review.status === "draft" && (
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs">
                  Draft
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {s.category} · {s.estimatedMinutes} min · difficulty{" "}
              {difficultyDots(s.difficulty)}
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}