import { cache } from "react";
import { getAccountSession } from "@/lib/account-session";

export const getEditorialAccess = cache(async () => {
  const session = await getAccountSession();
  if (session.status !== "ready") return session;
  const { supabase, user, displayName } = session;

  const { data: profile, error: profileError } = await supabase.from("editorial_profiles")
    .select("display_name, role").eq("user_id", user.id).maybeSingle();
  if (profileError) return { status: "unavailable" } as const;
  if (!profile) return { status: "forbidden" } as const;
  return { status: "ready", supabase, profile, userId: user.id, displayName } as const;
});
