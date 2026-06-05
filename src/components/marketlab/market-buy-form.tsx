"use client";

import { useActionState } from "react";

import { AuthField } from "@/components/marketlab/auth-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buyMarketSharesAction } from "@/lib/buy-actions";
import {
  initialBuyFormState,
  type PositionSummary,
} from "@/lib/buy-form-state";
import { formatCentsAsFakeDollars } from "@/lib/fake-money";
import { cn } from "@/lib/utils";

type MarketBuyFormProps = {
  marketId: string;
  balanceCents: number;
  position: PositionSummary;
};

function resolveDisplayValues(
  props: MarketBuyFormProps,
  state: typeof initialBuyFormState,
) {
  return {
    balanceCents: state.balanceCents ?? props.balanceCents,
    position: state.position ?? props.position,
  };
}

export function MarketBuyForm({
  marketId,
  balanceCents,
  position,
}: MarketBuyFormProps) {
  const [state, formAction, pending] = useActionState(
    buyMarketSharesAction,
    initialBuyFormState,
  );

  const display = resolveDisplayValues(
    { marketId, balanceCents, position },
    state,
  );

  return (
    <Card data-testid="market-buy-form">
      <CardHeader>
        <CardTitle className="text-base">Buy shares</CardTitle>
        <CardDescription>
          Spend fake dollars to add Yes or No shares. This is workshop play
          money, not real investing.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 space-y-1 text-sm">
          <p className="text-muted-foreground">
            Available fake balance:{" "}
            <span
              className="font-medium tabular-nums text-foreground"
              data-testid="buy-balance"
            >
              {formatCentsAsFakeDollars(display.balanceCents)}
            </span>
          </p>
          <p className="text-muted-foreground" data-testid="buy-position">
            Your position: Yes{" "}
            {formatCentsAsFakeDollars(display.position.yesSharesCents)}, No{" "}
            {formatCentsAsFakeDollars(display.position.noSharesCents)} (
            {formatCentsAsFakeDollars(display.position.investedCents)} invested)
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="market_id" value={marketId} />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              Side
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["yes", "no"] as const).map((side) => (
                <label
                  key={side}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3 transition-colors has-checked:border-primary has-checked:bg-primary/5",
                  )}
                >
                  <input
                    type="radio"
                    name="side"
                    value={side}
                    defaultChecked={side === "yes"}
                    required
                    className="size-4 accent-primary"
                  />
                  <span className="text-sm font-medium capitalize text-foreground">
                    {side}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <AuthField
            label="Fake dollars to spend"
            id="amount"
            name="amount"
            type="text"
            inputMode="decimal"
            placeholder="10.00"
            autoComplete="off"
            required
          />

          {state.status === "error" && state.message ? (
            <p
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
              data-testid="buy-error"
            >
              {state.message}
            </p>
          ) : null}

          {state.status === "success" && state.message ? (
            <p
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400"
              role="status"
              data-testid="buy-success"
            >
              {state.message}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Buying…" : "Buy with fake money"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
