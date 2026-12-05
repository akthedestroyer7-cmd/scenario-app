import { Info } from "lucide-react";

export default function DraftBanner() {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-xl border border-line bg-zinc-900/60 p-3 text-sm text-muted"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden />
      <p>
        Draft content for development only. Not yet reviewed by a certified
        instructor. Do not rely on it for real emergencies.
      </p>
    </div>
  );
}
