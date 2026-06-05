import { describe, expect, it } from "vitest";

import {
  buildMockYesHistory,
  filterYesHistoryByRange,
  formatYesChance,
  getCurrentYesProbability,
} from "./market-price-history";

const STABLE_MARKET_ID = "11111111-1111-1111-1111-111111111111";
const OTHER_MARKET_ID = "22222222-2222-2222-2222-222222222222";

describe("buildMockYesHistory", () => {
  it("returns a stable series for the same market id", () => {
    const first = buildMockYesHistory(STABLE_MARKET_ID);
    const second = buildMockYesHistory(STABLE_MARKET_ID);

    expect(first).toEqual(second);
    expect(first.length).toBe(48);
    expect(first[0]?.yes_probability).toBe(first[0]?.yes_probability);
    expect(first.at(-1)?.yes_probability).toBe(second.at(-1)?.yes_probability);
  });

  it("returns different current values for different market ids", () => {
    const a = getCurrentYesProbability(buildMockYesHistory(STABLE_MARKET_ID));
    const b = getCurrentYesProbability(buildMockYesHistory(OTHER_MARKET_ID));

    expect(a).not.toBe(b);
  });
});

describe("getCurrentYesProbability", () => {
  it("uses the last point in the full series", () => {
    const history = buildMockYesHistory(STABLE_MARKET_ID);
    const filtered = filterYesHistoryByRange(history, "1d");

    expect(getCurrentYesProbability(history)).toBe(
      history.at(-1)?.yes_probability,
    );
    expect(getCurrentYesProbability(filtered)).toBe(
      history.at(-1)?.yes_probability,
    );
  });
});

describe("filterYesHistoryByRange", () => {
  it("returns fewer points for 1d and 1w than all", () => {
    const history = buildMockYesHistory(STABLE_MARKET_ID);

    expect(filterYesHistoryByRange(history, "all").length).toBe(history.length);
    expect(filterYesHistoryByRange(history, "1w").length).toBeLessThan(
      history.length,
    );
    expect(filterYesHistoryByRange(history, "1d").length).toBeLessThan(
      filterYesHistoryByRange(history, "1w").length,
    );
  });
});

describe("formatYesChance", () => {
  it("formats rounded percentages", () => {
    expect(formatYesChance(62.4)).toBe("62%");
  });
});
