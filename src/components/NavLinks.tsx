"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Scenarios" },
  { href: "/drills", label: "Drills" },
  { href: "/settings", label: "Settings" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="flex shrink-0 items-center gap-1 text-sm">
      {LINKS.map(({ href, label }) => {
        const active =
          href === "/"
            ? pathname === "/" ||
              pathname.startsWith("/scenarios") ||
              pathname.startsWith("/rust-check")
            : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-2.5 py-1.5 transition active:scale-[0.98] ${
              active ? "bg-zinc-800 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
