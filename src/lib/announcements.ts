import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Database } from "@/types/database";
import { editorialPhotoUrl } from "@/lib/editorial-photo";

export type Announcement = Database["public"]["Tables"]["announcements"]["Row"];

export function safeAnnouncementLink(value: string | null) {
  if (!value || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  const url = URL.parse(value);
  return url?.protocol === "https:" && !url.username && !url.password ? url.href : null;
}

export async function getAnnouncements(placement: Announcement["placement"]) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  return readAnnouncements(url, key, placement);
}

async function readAnnouncements(url: string, key: string, placement: Announcement["placement"]) {
  "use cache";
  cacheLife("minutes");
  cacheTag("anuncios");

  const supabase = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data } = await supabase.from("announcements")
    .select("id, title, message, link_url, link_label, image_path, image_alt")
    .eq("placement", placement).eq("is_active", true).order("updated_at", { ascending: false });

  return (data ?? []).map((item) => ({
    ...item,
    link_url: safeAnnouncementLink(item.link_url),
    image_path: editorialPhotoUrl(item.image_path),
  }));
}
