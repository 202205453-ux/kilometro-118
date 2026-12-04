import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Clock3 } from "lucide-react";
import { NewsFeed } from "@/components/news-feed";
import { AnnouncementStrip } from "@/components/announcement-strip";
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

  return (
    <main className="container home-page">
      <div className="section-top home-heading rise-in">
        <div><p className="section-label edition-kicker">Arque · Edición 118</p><h1>En portada</h1></div>
        <Link href="#ultimas" className="outline-button jump-link">Explorar noticias <ArrowDown size={17} aria-hidden="true" /></Link>
      </div>
      {featured && <section className="frontpage-grid rise-in" aria-label="Noticias destacadas">
        <article className="lead-story">
          <Link className="lead-photo" href={`/noticias/${featured.slug}`}>
            <Image alt={featured.imageAlt} src={featured.image} fill preload sizes="(max-width: 850px) 100vw, 66vw" />
            <div className="lead-overlay">
              <div className="lead-details"><span className="lead-tag">{featured.category}</span><span><Clock3 size={14} aria-hidden="true" /> {featured.readingTime} min</span></div>
              <h2>{articleHeadline(featured)}</h2>
              <p>{featured.excerpt}</p>
              <span className="lead-cta">Leer la historia <ArrowUpRight size={17} aria-hidden="true" /></span>
            </div>
          </Link>
        </article>
        {highlights.length > 0 && <aside className="spotlight">
          <div className="spotlight-title"><h2>En foco</h2><span aria-hidden="true" /></div>
          {highlights.map((article) => (
            <article className="spotlight-story" key={article.id}>
              <Link className="spotlight-photo" tabIndex={-1} aria-hidden="true" href={`/noticias/${article.slug}`}>
                <Image src={article.image} alt="" fill sizes="104px" />
              </Link>
              <div><span className="section-label">{article.category}</span>
                <h3><Link href={`/noticias/${article.slug}`}>{article.title}</Link></h3>
                <span className="spotlight-time">{article.readingTime} min de lectura</span>
              </div>
            </article>
          ))}
          <Link className="spotlight-link" href="#ultimas">Todas las noticias <ArrowRight size={17} aria-hidden="true" /></Link>
        </aside>}
      </section>}
      <Suspense fallback={null}><AnnouncementStrip placement="home" /></Suspense>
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
