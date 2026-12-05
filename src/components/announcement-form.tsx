"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveAnnouncement } from "@/app/admin/anuncios/actions";
import type { Announcement } from "@/lib/announcements";

export function AnnouncementForm({ announcement }: { announcement?: Announcement }) {
  const [error, action, pending] = useActionState(saveAnnouncement.bind(null, announcement?.id ?? null), "");
  const [fields, setFields] = useState({
    title: announcement?.title ?? "",
    message: announcement?.message ?? "",
    placement: announcement?.placement ?? "home",
    link: announcement?.link_url ?? "",
    label: announcement?.link_label ?? "",
    imageAlt: announcement?.image_alt ?? "",
  });
  const [removePhoto, setRemovePhoto] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const selectedPhoto = useRef<File | null>(null);

  useEffect(() => {
    const input = photoInput.current;
    const photo = selectedPhoto.current;
    if (pending || !error || !input || !photo || input.files?.length) return;

    // React restablece el campo de archivo al resolver la acción, incluso si falló.
    const selection = new DataTransfer();
    selection.items.add(photo);
    input.files = selection.files;
  }, [error, pending]);

  function field<K extends keyof typeof fields>(key: K, value: typeof fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="editor-fields" aria-labelledby="announcement-form-title">
      <div className="announcement-form-title">
        <h2 id="announcement-form-title">{announcement ? "Editar anuncio" : "Nuevo anuncio"}</h2>
        {announcement && <Link className="outline-button" href="/admin/anuncios" prefetch={false}>Cancelar</Link>}
      </div>
      <form className="editor-form" action={action}>
        <input type="hidden" name="version" value={announcement?.updated_at ?? ""} />
        <label>Título<input name="title" value={fields.title} onChange={(e) => field("title", e.target.value)} maxLength={100} required /></label>
        <label>Mensaje<textarea name="message" rows={3} value={fields.message} onChange={(e) => field("message", e.target.value)} maxLength={280} required /></label>
        <div className="editor-field">
          <label htmlFor="ad-placement">Ubicación</label>
          <select id="ad-placement" name="placement" aria-describedby="ad-placement-help" value={fields.placement} onChange={(e) => field("placement", e.target.value === "home" ? "home" : "article")}>
            <option value="home">Portada</option>
            <option value="article">Detalle de noticia</option>
          </select>
          <small id="ad-placement-help">{fields.placement === "home" ? "Aparece en Publicidad, antes de las noticias de portada." : "Aparece en Publicidad, al final de las noticias."}</small>
        </div>
        <label>Enlace opcional<input name="link" placeholder="https://…" value={fields.link} onChange={(e) => field("link", e.target.value)} maxLength={2048} /></label>
        {fields.link.trim() && <label>Texto del botón<input name="label" placeholder="Más información" value={fields.label} onChange={(e) => field("label", e.target.value)} maxLength={45} /></label>}
        <label>
          Imagen opcional
          <input ref={photoInput} name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="ad-photo-help" onChange={(e) => { selectedPhoto.current = e.currentTarget.files?.[0] ?? null; }} />
          <small id="ad-photo-help">JPG, PNG o WebP de hasta 5 MB.</small>
        </label>
        <label>Descripción de la imagen<input name="imageAlt" placeholder="Si la dejas vacía, se usará el título" value={fields.imageAlt} onChange={(e) => field("imageAlt", e.target.value)} maxLength={220} /></label>
        {announcement?.image_path && <label className="check-field"><input type="checkbox" name="removePhoto" checked={removePhoto} onChange={(e) => setRemovePhoto(e.target.checked)} /> Quitar imagen actual</label>}
        {error && (
          <p className="form-error" role="alert">
            {typeof error === "string" ? error : <>
              Tu sesión terminó. <a className="back-link" href="/admin" target="_blank" rel="noopener noreferrer">Entra al panel en otra pestaña</a> y vuelve aquí para guardar el anuncio.
            </>}
          </p>
        )}
        <div className="announcement-form-actions">
          <button type="submit" name="intent" value="publish" className="solid-button" disabled={pending}>
            {announcement?.is_active ? "Guardar cambios" : "Publicar anuncio"}
          </button>
          <button type="submit" name="intent" value="draft" className="outline-button" disabled={pending}>
            {announcement?.is_active ? "Guardar y ocultar" : "Guardar borrador"}
          </button>
        </div>
        {pending && <p role="status" className="muted">Guardando anuncio…</p>}
      </form>
    </section>
  );
}
