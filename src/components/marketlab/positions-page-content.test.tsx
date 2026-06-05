import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { formatCentsAsFakeDollars } from "@/lib/fake-money";
import { formatCloseDate } from "@/lib/markets";
import type { PositionWithMarket } from "@/lib/positions";

import { PositionsPageContent } from "./positions-page-content";

const STABLE_MARKET_ID = "11111111-1111-1111-1111-111111111111";
const STABLE_POSITION_ID = "22222222-2222-2222-2222-222222222222";

function createPosition(
  overrides: Partial<PositionWithMarket> = {},
): PositionWithMarket {
  return {
    id: STABLE_POSITION_ID,
    user_id: "user-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    market_id: STABLE_MARKET_ID,
    yes_shares_cents: 100,
    no_shares_cents: 0,
    invested_cents: 100,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-02T00:00:00.000Z",
    market: {
      id: STABLE_MARKET_ID,
      title: "Test market",
      status: "open",
      close_date: "2026-12-31T23:59:59.000Z",
    },
    ...overrides,
  };
}

function renderPositions(props: Parameters<typeof PositionsPageContent>[0]) {
  return renderToStaticMarkup(<PositionsPageContent {...props} />);
}

describe("PositionsPageContent", () => {
  it("renders sign-in prompt for signed-out users", () => {
    const html = renderPositions({ configured: true, signedOut: true });

    expect(html).toContain('data-testid="positions-sign-in"');
    expect(html).toContain("/sign-in");
    expect(html).not.toContain('data-testid="position-row-');
  });

  it("renders empty state when the user has no positions", () => {
    const html = renderPositions({
      configured: true,
      positions: [],
      error: null,
    });

    expect(html).toContain('data-testid="positions-empty"');
    expect(html).toContain("/markets");
    expect(html).toContain("No positions yet");
  });

  it("renders Yes shares for a position", () => {
    const position = createPosition({
      yes_shares_cents: 100,
      no_shares_cents: 0,
    });
    const html = renderPositions({
      configured: true,
      positions: [position],
      error: null,
    });

    expect(html).toContain(formatCentsAsFakeDollars(100));
    expect(html).toContain('data-testid="position-yes-');
  });

  it("renders No shares for a position", () => {
    const position = createPosition({
      yes_shares_cents: 0,
      no_shares_cents: 250,
      invested_cents: 250,
    });
    const html = renderPositions({
      configured: true,
      positions: [position],
      error: null,
    });

    expect(html).toContain(formatCentsAsFakeDollars(250));
    expect(html).toContain('data-testid="position-no-');
  });

  it("displays invested fake amount", () => {
    const position = createPosition({ invested_cents: 500 });
    const html = renderPositions({
      configured: true,
      positions: [position],
      error: null,
    });

    expect(html).toContain(formatCentsAsFakeDollars(500));
    expect(html).toContain('data-testid="position-invested-');
  });

  it("links each position back to the market detail page", () => {
    const position = createPosition();
    const html = renderPositions({
      configured: true,
      positions: [position],
      error: null,
    });

    expect(html).toContain(`href="/markets/${STABLE_MARKET_ID}"`);
    expect(html).toContain("Test market");
    expect(html).toContain('data-testid="position-market-link"');
  });

  it("shows market status and close date", () => {
    const position = createPosition();
    const html = renderPositions({
      configured: true,
      positions: [position],
      error: null,
    });

    expect(html).toContain("Open");
    expect(html).toContain("Closes");
    expect(html).toContain(formatCloseDate(position.market.close_date));
  });
});
