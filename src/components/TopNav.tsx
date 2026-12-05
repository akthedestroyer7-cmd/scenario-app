import Link from "next/link";

export default function TopNav() {
  return (
    <header className="border-b border-line bg-canvas/80 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-[680px] items-center justify-between px-5 py-3"
      >
        <Link href="/" className="flex min-w-0 items-center gap-2.5 font-semibold">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-sky-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12h5l2-6 4 12 2-6h7" />
            </svg>
          </span>
          <span className="truncate">Emergency Skills Trainer</span>
          <span className="hidden rounded-full bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline">
            Prototype v0.1
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-4 text-sm text-muted">
          <Link href="/drills" className="hover:text-ink">
            Drills
          </Link>
          <Link href="/settings" className="hover:text-ink">
            Settings
          </Link>
        </div>
      </nav>
    </header>
  );
}
