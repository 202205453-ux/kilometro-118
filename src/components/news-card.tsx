import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { NewsSummary } from "@/types/news";
import { SaveButton } from "./save-button";

export function NewsCard({ article }: { article: NewsSummary }) {
  return (
    <article className="news-card">
      <Link className="card-photo" href={`/noticias/${article.slug}`} tabIndex={-1} aria-hidden="true">
        <Image src={article.image} alt="" fill sizes="(max-width: 550px) 100vw, (max-width: 880px) 50vw, 33vw" />
      </Link>
      <div className="card-content">
        <div className="card-meta"><span className="section-label">{article.category}</span><SaveButton slug={article.slug} /></div>
        <h3><Link href={`/noticias/${article.slug}`}>{article.title}</Link></h3>
        <time className="card-date" dateTime={article.dateTime}>{article.date}</time>
        <p>{article.excerpt}</p>
        <div className="card-bottom">
          <span><Clock3 size={14} aria-hidden="true" /> {article.readingTime} min</span>
          <Link href={`/noticias/${article.slug}`} aria-label={`Leer: ${article.title}`}>Leer <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}
