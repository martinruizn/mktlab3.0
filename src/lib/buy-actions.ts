"use server";

import { revalidatePath } from "next/cache";

import {
  type BuyFormState,
  emptyPosition,
  initialBuyFormState,
  isBuySide,
  type PositionSummary,
} from "@/lib/buy-form-state";
import {
  formatCentsAsFakeDollars,
  parseDollarInputToCents,
} from "@/lib/fake-money";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type BuyRpcResult = {
  balance_cents: number;
  yes_shares_cents: number;
  no_shares_cents: number;
  invested_cents: number;
};

function notConfiguredState(): BuyFormState {
  return {
    ...initialBuyFormState,
    status: "error",
    message: "Supabase is not configured.",
  };
}

function mapRpcError(message: string): string {
  if (message.includes("not_authenticated")) {
    return "Sign in to buy with fake money.";
  }
  if (message.includes("invalid_side")) {
    return "Choose Yes or No.";
  }
  if (message.includes("invalid_amount")) {
    return "Enter a valid fake dollar amount.";
  }
  if (message.includes("market_not_found")) {
    return "This market could not be found.";
  }
  if (message.includes("market_not_open")) {
    return "This market is not open for new positions.";
  }
  if (message.includes("market_expired")) {
    return "This market has passed its close date.";
  }
  if (message.includes("insufficient_balance")) {
    return "You do not have enough fake balance for this buy.";
  }
  if (message.includes("profile_not_found")) {
    return "Your profile could not be loaded.";
  }
  return "Something went wrong. Please try again.";
}

function toPositionSummary(result: BuyRpcResult): PositionSummary {
  return {
    yesSharesCents: result.yes_shares_cents,
    noSharesCents: result.no_shares_cents,
    investedCents: result.invested_cents,
  };
}

export async function buyMarketSharesAction(
  _prevState: BuyFormState,
  formData: FormData,
): Promise<BuyFormState> {
  if (!isSupabaseConfigured) {
    return notConfiguredState();
  }

  const marketId = String(formData.get("market_id") ?? "").trim();
  const side = String(formData.get("side") ?? "").trim();
  const amount = String(formData.get("amount") ?? "");

  if (!marketId) {
    return {
      ...initialBuyFormState,
      status: "error",
      message: "Market is missing.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ...initialBuyFormState,
      status: "error",
      message: "Sign in to buy with fake money.",
    };
  }

  if (!isBuySide(side)) {
    return {
      ...initialBuyFormState,
      status: "error",
      message: "Choose Yes or No.",
    };
  }

  const parsedAmount = parseDollarInputToCents(amount);
  if (!parsedAmount.ok) {
    return {
      ...initialBuyFormState,
      status: "error",
      message: parsedAmount.error,
    };
  }

  const { data, error } = await supabase.rpc("buy_market_shares", {
    p_market_id: marketId,
    p_side: side,
    p_amount_cents: parsedAmount.cents,
  });

  if (error) {
    return {
      ...initialBuyFormState,
      status: "error",
      message: mapRpcError(error.message),
    };
  }

  const result = data as BuyRpcResult;
  const position = result ? toPositionSummary(result) : emptyPosition;
  const balanceCents = result?.balance_cents ?? null;
  const sideLabel = side === "yes" ? "Yes" : "No";

  revalidatePath(`/markets/${marketId}`);
  revalidatePath("/positions");
  revalidatePath("/", "layout");

  return {
    status: "success",
    message: `Bought ${formatCentsAsFakeDollars(parsedAmount.cents)} on ${sideLabel}.`,
    balanceCents,
    position,
  };
}
