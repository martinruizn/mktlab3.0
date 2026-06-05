const DOLLAR_INPUT_PATTERN = /^\s*(\d+)(?:\.(\d{1,2}))?\s*$/;

const balanceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export type ParseDollarResult =
  | { ok: true; cents: number }
  | { ok: false; error: string };

export function formatCentsAsFakeDollars(cents: number): string {
  return `${balanceFormatter.format(cents / 100)} fake`;
}

export function parseDollarInputToCents(input: string): ParseDollarResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a fake dollar amount." };
  }

  const match = DOLLAR_INPUT_PATTERN.exec(trimmed);
  if (!match) {
    return {
      ok: false,
      error: "Use up to two decimal places, like 1 or 1.50.",
    };
  }

  const wholePart = match[1];
  const fractionPart = match[2] ?? "";

  if (fractionPart.length > 2) {
    return {
      ok: false,
      error: "Use up to two decimal places, like 1 or 1.50.",
    };
  }

  const wholeCents = BigInt(wholePart) * BigInt(100);
  const fractionCents =
    fractionPart.length === 0 ? BigInt(0) : BigInt(fractionPart.padEnd(2, "0"));
  const totalCents = wholeCents + fractionCents;

  if (totalCents <= BigInt(0)) {
    return { ok: false, error: "Amount must be greater than zero." };
  }

  if (totalCents > BigInt(Number.MAX_SAFE_INTEGER)) {
    return { ok: false, error: "Amount is too large." };
  }

  return { ok: true, cents: Number(totalCents) };
}
