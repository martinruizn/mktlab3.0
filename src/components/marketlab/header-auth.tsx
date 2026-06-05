import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { HeaderAuthState } from "@/lib/auth";
import { signOutAction } from "@/lib/auth-actions";
import { formatBalanceCents } from "@/lib/profiles";

type HeaderAuthProps = {
  state: HeaderAuthState;
};

export function HeaderAuth({ state }: HeaderAuthProps) {
  if (!state.configured) {
    return null;
  }

  if (!state.user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href="/sign-in">Sign in</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/sign-up">Sign up</Link>
        </Button>
      </div>
    );
  }

  const balanceLabel =
    state.profile != null
      ? formatBalanceCents(state.profile.balance_cents)
      : "Balance unavailable";

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block" data-testid="header-balance">
        <p className="text-xs text-muted-foreground">Balance</p>
        <p className="text-sm font-medium tabular-nums text-foreground">
          {balanceLabel}
        </p>
      </div>
      <div className="text-right sm:hidden" data-testid="header-balance-mobile">
        <p className="text-xs font-medium tabular-nums text-foreground">
          {balanceLabel}
        </p>
      </div>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    </div>
  );
}
