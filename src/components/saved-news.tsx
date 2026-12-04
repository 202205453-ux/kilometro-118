"use client";

import Link from "next/link";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { useReaderBookmarks } from "./reader-bookmarks";
import { NewsCard } from "./news-card";
import type { NewsSummary } from "@/types/news";

export function SavedNews({ articles }: { articles: NewsSummary[] }) {
  const { slugs, mode } = useReaderBookmarks();
  const visible = articles.filter(({ slug }) => slugs.includes(slug));
  if (mode === "loading") return <p className="muted" role="status">Cargando tus lecturas…</p>;
  if (mode === "unavailable") return <p className="empty-state" role="status">No pudimos consultar tus noticias guardadas. Inténtalo de nuevo.</p>;
  return <>
    <div className="bookmark-summary">
      {mode === "local" ? (
        <>
          <p>Estas noticias se guardan en este navegador.</p>
          <Link className="outline-button" href="/cuenta">Usar una cuenta <ArrowUpRight size={16} /></Link>
        </>
      ) : <p>Sincronizadas con tu cuenta de lector.</p>}
    </div>
    {visible.length ? (
      <div className="news-grid">{visible.map((article) => <NewsCard article={article} key={article.id} />)}</div>
    ) : (
      <div className="empty-state">
        <Bookmark size={31} aria-hidden="true" /><h2>Aún no tienes noticias guardadas</h2>
        <p>Marca los artículos que quieras leer más adelante.</p>
        <Link href="/#ultimas" className="solid-button">Explorar noticias <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    )}
  </>;
}
