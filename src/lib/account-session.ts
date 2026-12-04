import { cache } from "react";
import { connection } from "next/server";
import { normalizeDisplayName } from "@/lib/display-name";
import { createClient } from "@/lib/supabase/server";

export const getAccountSession = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return { status: "unconfigured" } as const;
  }
  await connection();
  const supabase = await createClient();
  if (!supabase) return { status: "unconfigured" } as const;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { status: "signed-out" } as const;
  const displayName = normalizeDisplayName(data.user.user_metadata?.display_name);
  return { status: "ready", supabase, user: data.user, displayName } as const;
});
