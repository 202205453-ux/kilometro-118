"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useReaderBookmarks } from "./reader-bookmarks";

export function SaveButton({ slug, label = false }: { slug: string; label?: boolean }) {
  const { slugs, mode, toggle } = useReaderBookmarks();
  const saved = slugs.includes(slug);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        type="button"
        className={label ? "outline-button" : "icon-button"}
        aria-label={saved ? "Quitar de guardadas" : "Guardar noticia"}
        aria-pressed={saved}
        title={saved ? "Quitar de guardadas" : "Guardar noticia"}
        disabled={pending || mode === "loading"}
        onClick={async () => {
          setPending(true);
          try {
            setError(!(await toggle(slug)));
          } catch {
            setError(true);
          } finally {
            setPending(false);
          }
        }}
      >
        <Bookmark size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        {label && (saved ? "Guardada" : "Guardar")}
      </button>
      {error && <span className={label ? "inline-feedback" : "sr-only"} role="status">No se pudo guardar el cambio. Inténtalo de nuevo.</span>}
    </>
  );
}
