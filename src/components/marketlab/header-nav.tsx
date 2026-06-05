"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const navLinkClass =
  "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground";

export function HeaderNav() {
  const pathname = usePathname();
  const marketsActive =
    pathname === "/markets" || pathname.startsWith("/markets/");

  return (
    <nav className="flex items-center gap-1" aria-label="Main">
      <Link
        href="/markets"
        className={cn(
          navLinkClass,
          marketsActive ? "bg-muted text-foreground" : "text-muted-foreground",
        )}
        aria-current={marketsActive ? "page" : undefined}
      >
        Markets
      </Link>
    </nav>
  );
}
