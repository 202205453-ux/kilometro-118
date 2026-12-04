"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link2, Minus, Plus } from "lucide-react";
import { SaveButton } from "./save-button";

export function ArticleReader({ slug, title, headings, children }: {
  slug: string;
  title: string;
  headings: { id: string; text: string }[];
  children: ReactNode;
}) {
  const body = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    function updateProgress() {
      const rect = body.current?.getBoundingClientRect();
      if (!rect || !progress.current) return;
      const start = Math.min(window.innerHeight * 0.55, rect.height * 0.5);
      const read = Math.min(1, Math.max(0, (start - rect.top) / rect.height));
      progress.current.style.transform = `scaleX(${read})`;
    }
    const observer = new ResizeObserver(updateProgress);
    if (body.current) observer.observe(body.current);
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href.split("#")[0] });
        setFeedback("");
        return;
      }
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setFeedback("Enlace copiado");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFeedback("Puedes copiar el enlace desde la barra de direcciones.");
      }
    }
  }

  return (
    <div className="reader-layout">
      <div className="reading-progress" aria-hidden="true"><div ref={progress} /></div>
      <aside className="reader-aside">
        {headings.length > 1 && <details className="reader-index" open>
          <summary>En este artículo</summary>
          <ul>{headings.map((heading) => <li key={heading.id}><a href={`#${heading.id}`}>{heading.text}</a></li>)}</ul>
        </details>}
      </aside>
      <div className="reader-main">
        <div className="reader-toolbar">
          <div className="font-controls" role="group" aria-label="Tamaño del texto">
            <button type="button" className="icon-button" aria-label="Reducir texto" disabled={size === -1} onClick={() => setSize(size - 1)}><Minus size={16} /></button>
            <span aria-hidden="true">Aa</span>
            <button type="button" className="icon-button" aria-label="Aumentar texto" disabled={size === 2} onClick={() => setSize(size + 1)}><Plus size={16} /></button>
          </div>
          <SaveButton slug={slug} label />
          <button className="outline-button" type="button" onClick={share}><Link2 size={17} aria-hidden="true" /> Compartir</button>
        </div>
        <span className="inline-feedback" role="status">{feedback}</span>
        <div className={`article-body size-${size + 1}`} ref={body}>{children}</div>
      </div>
    </div>
  );
}
