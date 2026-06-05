import type { Metadata } from "next";

import { PositionsPageContent } from "@/components/marketlab/positions-page-content";
import { fetchPositionsForUser } from "@/lib/positions";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My Positions",
  description:
    "View your Yes/No share positions and fake-money investments on MarketLab.",
};

export default async function PositionsPage() {
  if (!isSupabaseConfigured) {
    return <PositionsPageContent configured={false} />;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <PositionsPageContent configured signedOut />;
  }

  const { positions, error } = await fetchPositionsForUser(user.id);

  return (
    <PositionsPageContent configured positions={positions} error={error} />
  );
}
