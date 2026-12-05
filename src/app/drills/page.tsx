import Drills from "@/components/Drills";

export default function DrillsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Drills</h1>
        <p className="mt-2 text-muted">
          Short skill drills for rhythm and timing.
        </p>
      </header>
      <Drills />
    </div>
  );
}
