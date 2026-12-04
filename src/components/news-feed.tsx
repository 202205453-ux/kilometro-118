"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { NewsCard } from "./news-card";
import { normalizeSearch } from "@/lib/edition";
import type { NewsSummary } from "@/types/news";

export function NewsFeed({ articles, filterCategories = true }: { articles: NewsSummary[]; filterCategories?: boolean }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const categories = [...new Set(articles.map((article) => article.category))];
  const normalized = normalizeSearch(query.trim());
  const visible = articles.filter((article) =>
    (!category || article.category === category) &&
    normalizeSearch([article.title, article.subtitle, article.excerpt, article.category].join(" ")).includes(normalized)
  );

  return (
    <div className="news-feed">
      <div className="feed-controls">
        {filterCategories && <div className="category-filters" role="group" aria-label="Filtrar noticias por tema">
          {["", ...categories].map((item) => (
            <button type="button" className="filter-chip" key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>
              {item || "Todas"}
            </button>
          ))}
        </div>}
        <label className="search-field feed-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Filtrar por palabra</span>
          <input type="search" placeholder="Filtrar por palabra" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <p className="results-count" role="status">{visible.length} {visible.length === 1 ? "artículo" : "artículos"}</p>
      {visible.length ? <div className="news-grid">{visible.map((article) => <NewsCard key={article.id} article={article} />)}</div> : (
        <div className="empty-state">
          <Search size={28} aria-hidden="true" />
          <h3>No encontramos artículos</h3>
          <p>Prueba con otro tema o palabra.</p>
          <button className="outline-button" type="button" onClick={() => { setQuery(""); setCategory(""); }}>Limpiar filtros</button>
        </div>
      )}
    </div>
  );
}
