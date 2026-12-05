"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { NewsSummary } from "@/types/news";
import styles from "./headline-carousel.module.css";

export function HeadlineCarousel({ stories }: { stories: Pick<NewsSummary, "slug" | "title" | "category">[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = stories.length;
  const story = count ? stories[index % count] : undefined;
  const autoplay = count > 1 && !paused && !hovering && !focused;

  useEffect(() => {
    if (!autoplay) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;

    function syncRotation() {
      window.clearInterval(timer);
      if (!preference.matches && !document.hidden) {
        timer = window.setInterval(() => setIndex((current) => (current + 1) % count), 7000);
      }
    }

    syncRotation();
    preference.addEventListener("change", syncRotation);
    document.addEventListener("visibilitychange", syncRotation);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener("change", syncRotation);
      document.removeEventListener("visibilitychange", syncRotation);
    };
  }, [autoplay, count]);

  function move(offset: number) {
    setPaused(true);
    setIndex((current) => (current + offset + count) % count);
  }

  if (!story) return null;

  return (
    <section className={styles.carousel} aria-labelledby="headline-carousel-title">
      <h2 id="headline-carousel-title" className={styles.label}>Titulares</h2>
      <div
        className={styles.viewport}
        aria-live={paused ? "polite" : "off"}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovering(true); }}
        onPointerLeave={() => setHovering(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <Link key={story.slug} className={styles.story} href={`/noticias/${story.slug}`} prefetch={false}>
          <span className={styles.category}>{story.category}</span>
          <span className={styles.headline}>{story.title}</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {count > 1 && (
        <div className={styles.controls}>
          <button type="button" className="icon-button" aria-label="Titular anterior" onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>
          <button type="button" className={`icon-button ${styles.pause}`} aria-label={paused ? "Reanudar titulares" : "Pausar titulares"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
          <button type="button" className="icon-button" aria-label="Siguiente titular" onClick={() => move(1)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>
      )}
    </section>
  );
}
