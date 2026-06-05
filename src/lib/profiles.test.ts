import { describe, expect, it } from "vitest";

import { formatBalanceCents } from "@/lib/profiles";

describe("formatBalanceCents", () => {
  it("formats small balances with fake suffix", () => {
    expect(formatBalanceCents(1000)).toBe("$10.00 fake");
  });

  it("formats workshop starting balance", () => {
    expect(formatBalanceCents(10_000_000)).toBe("$100,000.00 fake");
  });

  it("formats zero balance", () => {
    expect(formatBalanceCents(0)).toBe("$0.00 fake");
  });
});
