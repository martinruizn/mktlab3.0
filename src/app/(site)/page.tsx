import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Cursor workshop
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          MarketLab is ready
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Browse fictional Yes/No markets using fake money. Your local app is
          running—open the market list to start exploring seeded markets.
        </p>
        <Button className="mt-8" asChild>
          <Link href="/markets">Browse markets</Link>
        </Button>
      </div>
    </div>
  );
}
