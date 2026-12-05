import { Info } from "lucide-react";

export default function DraftBanner() {
  return (
    <details className="rounded-2xl border border-line bg-zinc-900/60 px-3 py-2 text-sm text-muted">
      <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
        <Info className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
        <span>Prototype · draft content, not yet reviewed</span>
        <span className="ml-auto shrink-0 text-xs underline">Details</span>
      </summary>
      <p className="mt-2">
        Draft content for development only. Not yet reviewed by a certified
        instructor. Do not rely on it for real emergencies.
      </p>
    </details>
  );
}
