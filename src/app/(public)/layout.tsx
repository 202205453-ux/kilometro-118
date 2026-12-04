import type { ReactNode } from "react";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ReaderBookmarksProvider } from "@/components/reader-bookmarks";
import { getNews } from "@/lib/news";

async function HeaderWithSearch() {
  const stories = (await getNews().catch(() => [])).map(({ slug, title, subtitle, excerpt, category }) => ({
    slug, title, subtitle, excerpt, category,
  }));
  return <SiteHeader stories={stories} />;
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <ReaderBookmarksProvider>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Suspense fallback={<SiteHeader stories={[]} />}><HeaderWithSearch /></Suspense>
      <div id="contenido" tabIndex={-1}>{children}</div>
      <SiteFooter />
    </ReaderBookmarksProvider>
  );
}
