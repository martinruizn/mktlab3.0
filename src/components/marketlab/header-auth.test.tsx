import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HeaderAuth } from "@/components/marketlab/header-auth";
import type { HeaderAuthState } from "@/lib/auth";

const signedOutState: HeaderAuthState = {
  configured: true,
  user: null,
};

const signedInState: HeaderAuthState = {
  configured: true,
  user: { id: "user-1", email: "trader@example.com" },
  profile: {
    id: "user-1",
    balance_cents: 10_000_000,
    first_name: "Alex",
    last_name: "Trader",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  profileError: null,
};

const missingProfileState: HeaderAuthState = {
  configured: true,
  user: { id: "user-2", email: "missing@example.com" },
  profile: null,
  profileError: null,
};

function renderHeaderAuth(state: HeaderAuthState) {
  return renderToStaticMarkup(<HeaderAuth state={state} />);
}

describe("HeaderAuth", () => {
  it("renders sign-in and sign-up actions when signed out", () => {
    const html = renderHeaderAuth(signedOutState);

    expect(html).toContain("Sign in");
    expect(html).toContain("Sign up");
    expect(html).not.toContain("Sign out");
    expect(html).not.toContain("fake");
  });

  it("renders balance and sign-out when signed in", () => {
    const html = renderHeaderAuth(signedInState);

    expect(html).toContain("$100,000.00 fake");
    expect(html).toContain("Sign out");
    expect(html).not.toContain("Sign in");
    expect(html).not.toContain("Sign up");
  });

  it("shows unavailable balance when profile is missing", () => {
    const html = renderHeaderAuth(missingProfileState);

    expect(html).toContain("Balance unavailable");
    expect(html).toContain("Sign out");
    expect(html).not.toContain("Sign in");
    expect(html).not.toContain("Sign up");
  });

  it("renders nothing when Supabase is not configured", () => {
    const html = renderHeaderAuth({ configured: false });

    expect(html).toBe("");
  });
});
