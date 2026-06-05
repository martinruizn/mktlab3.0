import { describe, expect, it } from "vitest";

import { formatCloseDate, formatMarketStatus, isMarketStatus } from "./markets";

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
