import { getAccountSession } from "@/lib/account-session";
import type { ReaderAccountState } from "@/types/reader-account";

export async function GET() {
  const session = await getAccountSession();
  const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
  if (session.status !== "ready") {
    return Response.json({ account: null } satisfies ReaderAccountState, { headers });
  }

  const { data, error } = await session.supabase.from("reader_bookmarks")
    .select("article_slug").eq("user_id", session.user.id);

  return Response.json({
    account: { id: session.user.id, displayName: session.displayName },
    slugs: error ? null : data.map((item) => item.article_slug),
  } satisfies ReaderAccountState, { headers });
}
