"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Megaphone } from "lucide-react";

export function AnnouncementCarousel({ sample, children }: { sample: boolean; children: ReactNode[] }) {
  const track = useRef<HTMLUListElement>(null);
  const id = useId();
  const count = children.length;
  const [edges, setEdges] = useState({ start: true, end: count < 2 });

  function measure() {
    const list = track.current;
    if (!list) return;
    const start = list.scrollLeft <= 2;
    const end = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
    setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
  }

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [count]);

  function advance(direction: number) {
    const list = track.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!list || !first || !second) return;
    const stride = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const target = Math.round(list.scrollLeft / stride) + direction;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: stride * target, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <aside id="publicidad" className="advertising-carousel" aria-label={sample ? "Publicidad de muestra" : "Publicidad"}>
      <div className="advertising-heading">
        <div className="advertising-label">
          <h2><Megaphone size={15} aria-hidden="true" /> Publicidad</h2>
          {sample && <span>De muestra</span>}
        </div>
        {count > 1 && (
          <div className="advertising-controls">
            <button className="icon-button" type="button" aria-label="Anuncio anterior" aria-controls={id} disabled={edges.start} onClick={() => advance(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button className="icon-button" type="button" aria-label="Siguiente anuncio" aria-controls={id} disabled={edges.end} onClick={() => advance(1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <ul id={id} className="advertising-track" aria-label="Carrusel de anuncios" tabIndex={count > 1 ? 0 : undefined} onScroll={measure} ref={track}>
        {children}
      </ul>
    </aside>
  );
}
