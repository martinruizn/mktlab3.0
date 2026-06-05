import { describe, expect, it } from "vitest";

import {
  formatCentsAsFakeDollars,
  parseDollarInputToCents,
} from "./fake-money";

describe("formatCentsAsFakeDollars", () => {
  it("formats small balances with fake suffix", () => {
    expect(formatCentsAsFakeDollars(1000)).toBe("$10.00 fake");
  });

  it("formats workshop starting balance", () => {
    expect(formatCentsAsFakeDollars(10_000_000)).toBe("$100,000.00 fake");
  });

  it("formats zero balance", () => {
    expect(formatCentsAsFakeDollars(0)).toBe("$0.00 fake");
  });
});

describe("parseDollarInputToCents", () => {
  it("parses whole dollar amounts", () => {
    expect(parseDollarInputToCents("1")).toEqual({ ok: true, cents: 100 });
    expect(parseDollarInputToCents("10")).toEqual({ ok: true, cents: 1000 });
  });

  it("parses one- and two-decimal amounts", () => {
    expect(parseDollarInputToCents("1.5")).toEqual({ ok: true, cents: 150 });
    expect(parseDollarInputToCents("1.50")).toEqual({ ok: true, cents: 150 });
    expect(parseDollarInputToCents("10.00")).toEqual({ ok: true, cents: 1000 });
  });

  it("trims surrounding whitespace", () => {
    expect(parseDollarInputToCents("  2.25  ")).toEqual({
      ok: true,
      cents: 225,
    });
  });

  it("rejects empty input", () => {
    expect(parseDollarInputToCents("")).toEqual({
      ok: false,
      error: "Enter a fake dollar amount.",
    });
    expect(parseDollarInputToCents("   ")).toEqual({
      ok: false,
      error: "Enter a fake dollar amount.",
    });
  });

  it("rejects more than two decimal places", () => {
    expect(parseDollarInputToCents("1.234")).toEqual({
      ok: false,
      error: "Use up to two decimal places, like 1 or 1.50.",
    });
  });

  it("rejects non-numeric input", () => {
    expect(parseDollarInputToCents("abc")).toEqual({
      ok: false,
      error: "Use up to two decimal places, like 1 or 1.50.",
    });
  });

  it("rejects zero and negative amounts", () => {
    expect(parseDollarInputToCents("0")).toEqual({
      ok: false,
      error: "Amount must be greater than zero.",
    });
    expect(parseDollarInputToCents("0.00")).toEqual({
      ok: false,
      error: "Amount must be greater than zero.",
    });
  });
});
