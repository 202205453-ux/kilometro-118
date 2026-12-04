"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { NewsMediaItem } from "@/types/news";

export function PhotoGallery({ photos }: { photos: NewsMediaItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];

  function move(direction: number) {
    setSelected((current) => (current + direction + photos.length) % photos.length);
  }

  if (!photo) return null;

  return (
    <section className="article-gallery" aria-labelledby="gallery-title">
      <div className="section-top"><h2 id="gallery-title">En imágenes</h2></div>
      <div className="gallery-grid">
        {photos.map((item, index) => (
          <figure key={item.src}>
            <button className="gallery-photo" type="button" aria-label={`Ampliar fotografía ${index + 1}: ${item.alt}`} onClick={(event) => {
              trigger.current = event.currentTarget;
              setSelected(index);
              dialog.current?.showModal();
            }}>
              <Image src={item.src} alt="" fill sizes="(max-width: 600px) 50vw, 30vw" />
              <span><Maximize2 size={16} aria-hidden="true" /></span>
            </button>
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog className="reader-dialog gallery-dialog" ref={dialog} aria-labelledby="gallery-dialog-label" onClose={() => trigger.current?.focus()} onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
        <div className="dialog-heading">
          <h2 id="gallery-dialog-label">Fotografías</h2>
          <button autoFocus className="icon-button" type="button" aria-label="Cerrar galería" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <div className="gallery-full"><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 900px) 95vw, 880px" /></div>
        <div className="gallery-controls">
          <button className="icon-button" disabled={photos.length < 2} type="button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft size={20} /></button>
          <span role="status">{selected + 1} / {photos.length}</span>
          <button className="icon-button" disabled={photos.length < 2} type="button" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight size={20} /></button>
        </div>
        {photo.caption && <p>{photo.caption}</p>}
      </dialog>
    </section>
  );
}
