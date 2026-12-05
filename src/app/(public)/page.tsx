import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpRight, BookOpen } from "lucide-react";
import { NewsFeed } from "@/components/news-feed";
import { AnnouncementStrip } from "@/components/announcement-strip";
import { HeadlineCarousel } from "@/components/headline-carousel";
import { FeaturedStories } from "@/components/featured-stories";
import { getFeaturedNews, getNews, summarizeNews } from "@/lib/news";
import { articleHeadline, EDITION_THEME } from "@/lib/edition";

export default async function HomePage() {
  const articles = await getNews();
  const featured = getFeaturedNews(articles);
  const preferredTopics = ["el-puente-maria-sigue-sin-cruzar", "el-rio-que-da-vida-y-quita-casas", "la-larga-travesia-un-nombre-y-dos-siglos"];
  const remaining = articles.filter((article) => article.id !== featured?.id);
  const highlights = [...remaining].sort((a, b) => {
    const position = (slug: string) => preferredTopics.includes(slug) ? preferredTopics.indexOf(slug) : preferredTopics.length;
    return Number(Boolean(a.editionTitle)) - Number(Boolean(b.editionTitle)) || position(a.slug) - position(b.slug);
  }).slice(0, 3);
  const coverStories = featured ? [featured, ...highlights].map(({ slug, title, subtitle, category, excerpt, image, imageAlt, readingTime }) => ({
    slug, title: articleHeadline({ slug, title, subtitle }), category, excerpt, image, imageAlt, readingTime,
  })) : [];

  return (
    <main className="container home-page">
      <HeadlineCarousel stories={articles.slice(0, 6).map(({ slug, title, category }) => ({ slug, title, category }))} />
      <Suspense fallback={null}><AnnouncementStrip placement="home" /></Suspense>
      <div className="section-top home-heading rise-in">
        <div><p className="section-label edition-kicker">Arque · Edición 118</p><h1>En portada</h1></div>
        <Link href="#ultimas" className="outline-button jump-link">Explorar noticias <ArrowDown size={17} aria-hidden="true" /></Link>
      </div>
      <FeaturedStories stories={coverStories} />
      <section className="edition-banner" aria-label="La edición impresa">
        <div className="issue-emblem"><BookOpen size={25} aria-hidden="true" /><span>118</span></div>
        <div><p className="section-label">La edición de Arque</p><h2>{EDITION_THEME}</h2></div>
        <Link className="solid-button" href="/edicion">Conocer la edición <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </section>
      <section id="ultimas" className="feed-section">
        <div className="section-top"><div><h2>Últimas noticias</h2><p>Reportajes, crónicas y guías de Arque.</p></div></div>
        <NewsFeed articles={articles.map(summarizeNews)} />
      </section>
    </main>
  );
}
