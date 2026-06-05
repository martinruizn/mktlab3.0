export type BuySide = "yes" | "no";

export type PositionSummary = {
  yesSharesCents: number;
  noSharesCents: number;
  investedCents: number;
};

export type BuyFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  balanceCents: number | null;
  position: PositionSummary | null;
};

export const emptyPosition: PositionSummary = {
  yesSharesCents: 0,
  noSharesCents: 0,
  investedCents: 0,
};

export const initialBuyFormState: BuyFormState = {
  status: "idle",
  message: null,
  balanceCents: null,
  position: null,
};

export function isBuySide(value: string): value is BuySide {
  return value === "yes" || value === "no";
}
