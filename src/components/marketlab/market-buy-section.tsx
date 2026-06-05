import Link from "next/link";

import { MarketBuyForm } from "@/components/marketlab/market-buy-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { emptyPosition } from "@/lib/buy-form-state";
import { isMarketBuyable, type Market } from "@/lib/markets";
import { fetchPositionForUserAndMarket } from "@/lib/positions";
import { fetchProfileForUser } from "@/lib/profiles";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type MarketBuySectionProps = {
  market: Market;
};

function MarketBuyUnavailable() {
  return (
    <Card data-testid="market-buy-unavailable">
      <CardHeader>
        <CardTitle className="text-base">Buy shares</CardTitle>
        <CardDescription>
          This market is no longer open for new positions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Buying unavailable</p>
      </CardContent>
    </Card>
  );
}

function MarketBuySignInPrompt() {
  return (
    <Card data-testid="market-buy-sign-in">
      <CardHeader>
        <CardTitle className="text-base">Buy shares</CardTitle>
        <CardDescription>
          Sign in to spend fake money on Yes or No shares.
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

export async function MarketBuySection({ market }: MarketBuySectionProps) {
  if (!isSupabaseConfigured) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buy shares</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Connect Supabase to buy with fake money.
          </p>
        </CardContent>
      </Card>
    );
  }

  const buyable = isMarketBuyable(market);

  if (!buyable) {
    return <MarketBuyUnavailable />;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <MarketBuySignInPrompt />;
  }

  const { profile, error: profileError } = await fetchProfileForUser(user.id);
  const { position, error: positionError } =
    await fetchPositionForUserAndMarket(user.id, market.id);

  if (profileError || !profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buy shares</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive" role="alert">
            {profileError ?? "Your fake balance could not be loaded."}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (positionError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buy shares</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive" role="alert">
            {positionError}
          </p>
        </CardContent>
      </Card>
    );
  }

  const positionSummary = position
    ? {
        yesSharesCents: position.yes_shares_cents,
        noSharesCents: position.no_shares_cents,
        investedCents: position.invested_cents,
      }
    : emptyPosition;

  return (
    <MarketBuyForm
      marketId={market.id}
      balanceCents={profile.balance_cents}
      position={positionSummary}
    />
  );
}
