"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import type { NewsArticle } from "@/types/news";
import styles from "./featured-stories.module.css";

export type FeaturedStory = Pick<NewsArticle, "slug" | "title" | "category" | "excerpt" | "image" | "imageAlt" | "readingTime">;

export function FeaturedStories({ stories }: { stories: FeaturedStory[] }) {
  const trackId = useId();
  const [index, setIndex] = useState(0);
  const count = stories.length;
  const current = Math.min(index, count - 1);
  const story = stories[current];

  function select(position: number) {
    setIndex((position + count) % count);
  }

  if (!story) return null;

  return (
    <section className={styles.carousel} aria-label="Noticias destacadas" aria-roledescription="carrusel">
      <div className={styles.stage}>
        <div id={trackId} className={styles.viewport}>
          <article key={story.slug} aria-label={`Noticia ${current + 1} de ${count}`}>
            <Link className={styles.cover} href={`/noticias/${story.slug}`} aria-labelledby={`${trackId}-title`}>
              <Image
                className={styles.coverImage}
                alt={story.imageAlt}
                src={story.image}
                fill
                preload={current === 0}
                sizes="(max-width: 860px) 94vw, (max-width: 1300px) 63vw, 840px"
              />
              <div className={styles.coverCopy}>
                <div className={styles.storyMeta}>
                  <span className={styles.tag}>{story.category}</span>
                  <span><Clock3 size={14} aria-hidden="true" /> {story.readingTime} min</span>
                </div>
                <h2 id={`${trackId}-title`}>{story.title}</h2>
                <p>{story.excerpt}</p>
                <span className={styles.readLink}>Leer noticia <ArrowUpRight size={17} aria-hidden="true" /></span>
              </div>
            </Link>
          </article>
        </div>
        {count > 1 && (
          <div className={styles.stageControls}>
            <button className="icon-button" type="button" aria-label="Noticia destacada anterior" aria-controls={trackId} onClick={() => select(current - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
            <span className={styles.counter} aria-hidden="true">{String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <button className="icon-button" type="button" aria-label="Siguiente noticia destacada" aria-controls={trackId} onClick={() => select(current + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
        )}
      </div>
      {count > 1 && (
        <div className={styles.selection}>
          <div className={styles.selectionHeading}><h2>Selección editorial</h2></div>
          <ul className={styles.storyList} aria-label="Elegir noticia destacada">
            {stories.map((story, position) => (
              <li key={story.slug}>
                <button
                  className={styles.storyButton}
                  type="button"
                  aria-label={story.title}
                  aria-pressed={position === current}
                  aria-controls={trackId}
                  onClick={() => select(position)}
                >
                  <span className={styles.thumbnail}><Image alt="" src={story.image} fill sizes="(max-width: 550px) 22vw, 76px" /></span>
                  <span className={styles.storyLabel}>
                    <span>{story.category}</span>
                    <strong>{story.title}</strong>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link className={styles.allStories} href="#ultimas">Todas las noticias <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      )}
      <span className="sr-only" role="status">{count > 1 ? `Noticia ${current + 1} de ${count}. ${story.title}` : ""}</span>
    </section>
  );
}
