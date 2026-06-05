import { describe, expect, it } from "vitest";

import {
  formatCloseDate,
  formatMarketStatus,
  isMarketBuyable,
  isMarketStatus,
  type Market,
} from "./markets";

const sampleMarket: Market = {
  id: "11111111-1111-1111-1111-111111111111",
  title: "Test",
  description: "Desc",
  status: "open",
  close_date: "2026-12-31T23:59:59.000Z",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("formatMarketStatus", () => {
  it("returns labels and variants for known statuses", () => {
    expect(formatMarketStatus("open")).toEqual({
      label: "Open",
      variant: "default",
    });
    expect(formatMarketStatus("closed")).toEqual({
      label: "Closed",
      variant: "secondary",
    });
    expect(formatMarketStatus("settled")).toEqual({
      label: "Settled",
      variant: "outline",
    });
  });

  it("falls back for unknown status strings", () => {
    expect(formatMarketStatus("pending")).toEqual({
      label: "pending",
      variant: "outline",
    });
  });
});

describe("isMarketStatus", () => {
  it("narrows valid market statuses", () => {
    expect(isMarketStatus("open")).toBe(true);
    expect(isMarketStatus("invalid")).toBe(false);
  });
});

describe("formatCloseDate", () => {
  it("formats ISO timestamps for display", () => {
    const formatted = formatCloseDate("2026-06-15T18:30:00.000Z");
    expect(formatted).toMatch(/Jun/);
    expect(formatted.length).toBeGreaterThan(5);
  });
});

describe("isMarketBuyable", () => {
  const now = new Date("2026-06-01T12:00:00.000Z");

  it("returns true for open markets before close date", () => {
    expect(isMarketBuyable(sampleMarket, now)).toBe(true);
  });

  it("returns false for open markets past close date", () => {
    expect(
      isMarketBuyable(
        { ...sampleMarket, close_date: "2026-05-01T12:00:00.000Z" },
        now,
      ),
    ).toBe(false);
  });

  it("returns false for closed or settled markets", () => {
    expect(isMarketBuyable({ ...sampleMarket, status: "closed" }, now)).toBe(
      false,
    );
    expect(isMarketBuyable({ ...sampleMarket, status: "settled" }, now)).toBe(
      false,
    );
  });
});
