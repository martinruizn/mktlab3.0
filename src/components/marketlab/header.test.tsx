import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getHeaderAuthState: vi.fn(),
}));

vi.mock("@/components/marketlab/theme-toggle", () => ({
  ThemeToggle: () => <button type="button">Theme toggle</button>,
}));

vi.mock("@/components/marketlab/header-nav", () => ({
  HeaderNav: () => <nav aria-label="Main">Markets</nav>,
}));

import { Header } from "@/components/marketlab/header";
import { getHeaderAuthState } from "@/lib/auth";

describe("Header", () => {
  it("keeps theme toggle alongside signed-out auth actions", async () => {
    vi.mocked(getHeaderAuthState).mockResolvedValue({
      configured: true,
      user: null,
    });

    const html = renderToStaticMarkup(await Header());

    expect(html).toContain("data-auth-slot");
    expect(html).toContain("Sign in");
    expect(html).toContain("Theme toggle");
  });

  it("keeps theme toggle alongside signed-in balance", async () => {
    vi.mocked(getHeaderAuthState).mockResolvedValue({
      configured: true,
      user: { id: "user-1", email: "trader@example.com" },
      profile: {
        id: "user-1",
        balance_cents: 1000,
        first_name: "Alex",
        last_name: "Trader",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
      profileError: null,
    });

    const html = renderToStaticMarkup(await Header());

    expect(html).toContain("$10.00 fake");
    expect(html).toContain("Theme toggle");
  });
});
