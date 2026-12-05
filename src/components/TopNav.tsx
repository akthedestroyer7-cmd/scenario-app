import Link from "next/link";
import { Suspense } from "react";
import NavLinks from "@/components/NavLinks";

export default function TopNav() {
  return (
    <header className="site-chrome sticky top-0 z-40 border-b border-line bg-zinc-950/80 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-[680px] items-center justify-between gap-3 px-5 py-2.5"
      >
        <Link href="/" className="flex min-w-0 items-center gap-2.5 font-semibold">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-cyan-400"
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
          <span className="truncate">Skills Trainer</span>
          <span className="hidden rounded-full bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline">
            v0.1 prototype
          </span>
        </Link>
        <Suspense fallback={null}>
          <NavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
