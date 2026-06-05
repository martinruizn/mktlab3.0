import type { Profile } from "@/lib/profiles";
import { fetchProfileForUser } from "@/lib/profiles";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type HeaderAuthState =
  | { configured: false }
  | { configured: true; user: null }
  | {
      configured: true;
      user: { id: string; email?: string };
      profile: Profile | null;
      profileError: string | null;
    };

export async function getHeaderAuthState(): Promise<HeaderAuthState> {
  if (!isSupabaseConfigured) {
    return { configured: false };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null };
  }

  const { profile, error } = await fetchProfileForUser(user.id);

  return {
    configured: true,
    user: { id: user.id, email: user.email },
    profile,
    profileError: error,
  };
}
