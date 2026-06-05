import Link from "next/link";

import { PositionsList } from "@/components/marketlab/positions-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PositionWithMarket } from "@/lib/positions";

type PositionsPageContentProps =
  | { configured: false }
  | { configured: true; signedOut: true }
  | {
      configured: true;
      signedOut?: false;
      positions: PositionWithMarket[];
      error: string | null;
    };

function PositionsSignInPrompt() {
  return (
    <Card data-testid="positions-sign-in">
      <CardHeader>
        <CardTitle className="text-base">Sign in required</CardTitle>
        <CardDescription>
          Sign in to view your positions across fictional markets.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function PositionsEmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center"
      data-testid="positions-empty"
    >
      <h2 className="text-lg font-semibold text-foreground">
        No positions yet
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Buy Yes or No shares on an open market to see your fake-money positions
        here.
      </p>
      <Button variant="outline" size="sm" className="mt-6" asChild>
        <Link href="/markets">Browse markets</Link>
      </Button>
    </div>
  );
}

export function PositionsPageContent(props: PositionsPageContentProps) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-medium text-muted-foreground">
          Your portfolio
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">
          My Positions
        </h1>
      </header>

      {!props.configured ? (
        <p className="text-sm text-muted-foreground">
          Connect Supabase to load your positions.
        </p>
      ) : "signedOut" in props && props.signedOut ? (
        <PositionsSignInPrompt />
      ) : "positions" in props && props.error ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Could not load positions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-destructive" role="alert">
              {props.error}
            </p>
          </CardContent>
        </Card>
      ) : "positions" in props && props.positions.length === 0 ? (
        <PositionsEmptyState />
      ) : "positions" in props ? (
        <PositionsList positions={props.positions} />
      ) : null}
    </div>
  );
}
