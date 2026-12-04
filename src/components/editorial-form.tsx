"use client";

import { useActionState, useState } from "react";
import { saveArticle } from "@/app/admin/actions";
import type { Database } from "@/types/database";

type Status = Database["public"]["Tables"]["articles"]["Row"]["status"];
export type EditorArticle = {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: string;
  body: string;
  status: Status;
  version: string;
  coverAlt: string;
  coverCredit: string;
  coverPath: string | null;
};

export function EditorialForm({ article, categories }: {
  article?: EditorArticle;
  categories: { name: string; id: string }[];
}) {
  const [error, action, pending] = useActionState(saveArticle.bind(null, article?.id ?? null), "");
  const [fields, setFields] = useState({
    title: article?.title ?? "",
    subtitle: article?.subtitle ?? "",
    excerpt: article?.excerpt ?? "",
    body: article?.body ?? "",
    category: article?.category ?? "",
    coverAlt: article?.coverAlt ?? "",
    coverCredit: article?.coverCredit ?? "",
  });

  function set(field: keyof typeof fields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
  }

  return (
    <form className="editor-form news-editor" action={action}>
      <input type="hidden" name="version" value={article?.version ?? ""} />
      <div className="editor-fields">
        <label>Titular <input name="title" required maxLength={160} value={fields.title} onChange={(e) => set("title", e.target.value)} /></label>
        <label>Subtítulo <input name="subtitle" maxLength={180} value={fields.subtitle} onChange={(e) => set("subtitle", e.target.value)} /></label>
        <label>Bajada <textarea name="excerpt" required maxLength={350} rows={3} value={fields.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></label>
        <div className="editor-field">
          <label htmlFor="article-body">Texto</label>
          <textarea id="article-body" name="body" aria-describedby="article-body-help" required maxLength={65000} rows={13} value={fields.body} onChange={(e) => set("body", e.target.value)} />
          <small id="article-body-help">Separa los párrafos con una línea en blanco. Usa ## para subtítulos, &gt; para citas y un guion al comienzo de cada elemento de una lista.</small>
        </div>
      </div>
      <div className="editor-fields editor-aside">
        <div className="editor-field">
          <label htmlFor="article-category">Categoría</label>
          <select id="article-category" name="category" required value={fields.category} onChange={(e) => set("category", e.target.value)}>
            <option value="">Selecciona una categoría</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div className="editor-field">
          <label htmlFor="article-photo">Foto de portada</label>
          <input id="article-photo" type="file" name="photo" aria-describedby="article-photo-help" accept="image/jpeg,image/png,image/webp" />
          <small id="article-photo-help">{article?.coverPath ? "Ya hay una portada. Elige una foto para reemplazarla." : "JPG, PNG o WebP de hasta 5 MB."}</small>
        </div>
        <label>Texto alternativo <input name="coverAlt" maxLength={220} value={fields.coverAlt} onChange={(e) => set("coverAlt", e.target.value)} /></label>
        <label>Crédito de la foto <input name="coverCredit" maxLength={220} value={fields.coverCredit} onChange={(e) => set("coverCredit", e.target.value)} /></label>
      </div>
      <div className="editor-form-footer">
        {error && <p className="form-error" role="alert">{error}</p>}
        {pending && <p className="muted" role="status">Guardando cambios…</p>}
        <div className="admin-actions">
          {article?.status === "published" &&
            <button className="outline-button" name="intent" value="archived" type="submit" disabled={pending}
              onClick={(event) => { if (!window.confirm("¿Quieres retirar esta noticia de la portada?")) event.preventDefault(); }}>Retirar</button>}
          {article?.status !== "published" && <button className="outline-button" name="intent" value="draft" type="submit" disabled={pending}>Guardar borrador</button>}
          <button className="solid-button" name="intent" value="published" type="submit" disabled={pending}>{article?.status === "published" ? "Actualizar publicación" : "Publicar"}</button>
        </div>
      </div>
    </form>
  );
}
