import Link from "next/link";

import { Button } from "@/components/ui/button";

export type MarketsEmptyReason = "unconfigured" | "empty" | "error";

type MarketsEmptyStateProps = {
  reason: MarketsEmptyReason;
  errorMessage?: string | null;
};

const COPY: Record<MarketsEmptyReason, { title: string; description: string }> =
  {
    unconfigured: {
      title: "Supabase is not configured",
      description:
        "Add your Supabase URL and publishable key to load fictional markets. The list works for signed-in and signed-out visitors once connected.",
    },
    empty: {
      title: "No markets yet",
      description:
        "Seed data has not been applied yet. Run task db:push after linking your project to load workshop markets.",
    },
    error: {
      title: "Could not load markets",
      description:
        "Something went wrong while fetching markets. Try again in a moment.",
    },
  };

export function MarketsEmptyState({
  reason,
  errorMessage,
}: MarketsEmptyStateProps) {
  const copy = COPY[reason];

  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center"
      data-empty-reason={reason}
    >
      <h2 className="text-lg font-semibold text-foreground">{copy.title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {copy.description}
      </p>
      {reason === "error" && errorMessage ? (
        <p className="mt-3 max-w-md text-xs text-muted-foreground">
          {errorMessage}
        </p>
      ) : null}
      {reason === "empty" ? (
        <Button variant="outline" size="sm" className="mt-6" asChild>
          <Link href="/">Back to home</Link>
        </Button>
      ) : null}
    </div>
  );
}
