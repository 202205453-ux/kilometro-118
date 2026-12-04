import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Clock3 } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/article-reader";
import { AnnouncementStrip } from "@/components/announcement-strip";
import { NewsCard } from "@/components/news-card";
import { PhotoGallery } from "@/components/photo-gallery";
import { getNews, getNewsBySlug } from "@/lib/news";
import { articleHeadline } from "@/lib/edition";
import issueData from "@/data/kilometro118.json";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return issueData.articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getNewsBySlug((await params).slug);
  return article ? { title: articleHeadline(article), description: article.excerpt } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const articles = await getNews();
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  const headline = articleHeadline(article);
  const subtitle = headline === article.title ? article.subtitle : article.title;
  const body = article.content.filter(({ text }) => text !== article.title && text !== article.excerpt);
  const headings = body.flatMap((block, index) => block.type === "heading" && block.text.length < 80 ? [{ id: `seccion-${index}`, text: block.text }] : []);
  const others = articles.filter((item) => item.slug !== slug);
  const related = [...others.filter((item) => item.categorySlug === article.categorySlug), ...others.filter((item) => item.categorySlug !== article.categorySlug)].slice(0, 3);
  const gallery = article.media.filter((item) => item.src !== article.image);

  return (
    <main className="container story-page">
      <Link className="back-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Portada</Link>
      <article>
        <header className="story-header rise-in">
          <div className="story-breadcrumb"><Link className="section-label" href={`/categoria/${article.categorySlug}`}>{article.category}</Link>
            {article.pageStart && <><i /><Link href="/edicion">Edición 118 · pág. {article.pageStart}</Link></>}
          </div>
          <h1>{headline}</h1>
          {subtitle && <p className="story-subtitle">{subtitle}</p>}
          <p className="story-deck">{article.excerpt}</p>
          <div className="story-byline">
            <span className="author-mark" aria-hidden="true">118</span>
            <div><strong>{article.author}</strong><time dateTime={article.dateTime}>{article.date}</time></div>
            <span className="story-length"><Clock3 size={16} aria-hidden="true" /> {article.readingTime} min de lectura</span>
          </div>
        </header>
        <figure className="story-cover">
          <div><Image src={article.image} alt={article.imageAlt} fill preload sizes="(max-width: 900px) 100vw, 1180px" /></div>
          {article.imageCredit && <figcaption>{article.imageCredit}</figcaption>}
        </figure>
        <ArticleReader slug={slug} title={headline} headings={headings}>
          {body.map((block, index) => {
            if (block.type === "heading") return <h2 id={`seccion-${index}`} key={index}>{block.text}</h2>;
            if (block.type === "quote") return <blockquote key={index}>{block.text}</blockquote>;
            if (block.type === "caption") return <p className="story-caption" key={index}>{block.text}</p>;
            if (block.type === "list") return (
              <ul className="article-list" key={index}>
                {block.text.split("\n").filter(Boolean).map((item, position) => <li key={position}>{item}</li>)}
              </ul>
            );
            return <p key={index}>{block.text}</p>;
          })}
        </ArticleReader>
        {gallery.length > 0 && <PhotoGallery photos={gallery} />}
      </article>
      <Suspense fallback={null}><AnnouncementStrip placement="article" /></Suspense>

      {related.length > 0 && <section className="related-section">
        <div className="section-top"><h2>Sigue leyendo</h2></div>
        <div className="news-grid">{related.map((item) => <NewsCard key={item.id} article={item} />)}</div>
      </section>}
    </main>
  );
}
