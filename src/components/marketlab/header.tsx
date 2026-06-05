import Link from "next/link";

import { HeaderNav } from "@/components/marketlab/header-nav";
import { ThemeToggle } from "@/components/marketlab/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/markets"
            className="text-xl font-semibold tracking-tight text-foreground hover:text-primary"
          >
            MarketLab
          </Link>
          <HeaderNav />
        </div>
        <div className="flex items-center gap-2" data-auth-slot>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
