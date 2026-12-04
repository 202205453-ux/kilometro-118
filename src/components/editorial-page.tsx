import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { EditorialForm } from "./editorial-form";
import { getEditorialAccess } from "@/lib/editorial";
import { editableBody } from "@/lib/article-content";

export async function EditorialPage({ id }: { id?: string }) {
  const access = await getEditorialAccess();
  if (access.status !== "ready") redirect("/admin");
  if (id && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();

  const [{ data: categories, error }, result] = await Promise.all([
    access.supabase.from("categories").select("id, name, is_active").order("sort_order"),
    id ? access.supabase.from("articles").select("*").eq("id", id).maybeSingle() : Promise.resolve(null),
  ]);
  if (error || result?.error) return <p className="form-error" role="alert">No pudimos cargar el editor. Revisa la conexión de Supabase.</p>;
  const article = result?.data;
  if (id && !article) notFound();

  return <>
    <Link className="back-link" href="/admin"><ArrowLeft size={17} /> Volver a noticias</Link>
    <div className="admin-title"><h1>{article ? "Editar noticia" : "Nueva noticia"}</h1></div>
    <EditorialForm categories={(categories ?? []).filter((category) => category.is_active || category.id === article?.category_id)}
      article={article ? {
        id: article.id, title: article.title, subtitle: article.subtitle ?? "", excerpt: article.excerpt,
        body: editableBody(article.content),
        category: article.category_id ?? "", status: article.status, version: article.updated_at,
        coverAlt: article.cover_image_alt ?? "", coverCredit: article.cover_credit ?? "", coverPath: article.cover_image_path,
      } : undefined} />
  </>;
}
