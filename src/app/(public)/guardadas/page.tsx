import type { Metadata } from "next";
import { SavedNews } from "@/components/saved-news";
import { getNews, summarizeNews } from "@/lib/news";

export const metadata: Metadata = { title: "Guardadas" };

export default async function SavedPage() {
  return (
    <main className="container inner-page">
      <div className="page-intro rise-in"><h1>Guardadas</h1></div>
      <SavedNews articles={(await getNews()).map(summarizeNews)} />
    </main>
  );
}
