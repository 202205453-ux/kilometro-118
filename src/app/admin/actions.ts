"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEditorialAccess } from "@/lib/editorial";
import { categorySlug } from "@/lib/edition";
import { editableBody, parseEditorialBody } from "@/lib/article-content";
import { editorialPhotoBucket, uploadEditorialPhoto } from "@/lib/editorial-photo";

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function input(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(_previous: string, form: FormData) {
  const supabase = await createClient();
  if (!supabase) return "Supabase aún no está configurado.";
  const email = input(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) return "Escribe tu correo y contraseña.";
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return "Revisa tu correo y contraseña e inténtalo de nuevo.";
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut({ scope: "local" });
  redirect("/admin");
}

export async function saveArticle(id: string | null, _previous: string, form: FormData) {
  const access = await getEditorialAccess();
  if (access.status !== "ready") return "Vuelve a iniciar sesión con una cuenta editorial.";
  const supabase = access.supabase;
  const title = input(form, "title");
  const subtitle = input(form, "subtitle");
  const excerpt = input(form, "excerpt");
  const body = input(form, "body");
  const categoryId = input(form, "category");
  const status = input(form, "intent");
  if (status !== "draft" && status !== "published" && status !== "archived" && status !== "review") return "Selecciona un estado válido.";
  if (!id && (status === "archived" || status === "review")) return "Primero guarda la noticia como borrador.";
  if (!title || !excerpt || !body || !uuid.test(categoryId)) return "Completa el título, la bajada, la categoría y el texto.";
  if (title.length > 160 || subtitle.length > 180 || excerpt.length > 350 || body.length > 65000) return "Algún campo supera el máximo permitido.";
  if (id && !uuid.test(id)) return "La noticia seleccionada no existe.";

  const [{ data: category }, original] = await Promise.all([
    supabase.from("categories").select("id, is_active").eq("id", categoryId).maybeSingle(),
    id ? supabase.from("articles").select("slug, category_id, content, updated_at, published_at, cover_image_path").eq("id", id).maybeSingle() : Promise.resolve(null),
  ]);
  const article = original?.data;
  if (!category || (!category.is_active && category.id !== article?.category_id)) return "Elige una categoría activa.";
  if (id && (!article || article.updated_at !== input(form, "version"))) return "La noticia cambió. Abre de nuevo el editor para obtener la última versión.";
  const slug = article?.slug ?? `${categorySlug(title).slice(0, 95).replace(/-$/, "") || "noticia"}-${crypto.randomUUID().slice(0, 8)}`;
  const coverAlt = input(form, "coverAlt");
  const coverCredit = input(form, "coverCredit");
  if (coverAlt.length > 220 || coverCredit.length > 220) return "El texto alternativo y el crédito admiten hasta 220 caracteres.";
  const photo = await uploadEditorialPhoto(supabase, access.userId, form.get("photo"), coverAlt);
  if (photo && "error" in photo) return photo.error;

  const currentBody = article ? editableBody(article.content) : null;
  const content = article && currentBody?.trim() === body ? article.content : parseEditorialBody(body);
  const values = {
    title,
    slug,
    subtitle: subtitle || null,
    excerpt,
    category_id: categoryId,
    content,
    status,
    published_at: status === "published" ? article?.published_at ?? new Date().toISOString() : article?.published_at ?? null,
    cover_image_path: photo?.url ?? article?.cover_image_path ?? null,
    cover_image_alt: coverAlt || null,
    cover_credit: coverCredit || null,
  } as const;
  const result = id && article
    ? await supabase.from("articles").update(values).eq("id", id).eq("updated_at", article.updated_at).select("id").maybeSingle()
    : await supabase.from("articles").insert(values).select("id").single();

  if (result.error || !result.data) {
    if (photo) await supabase.storage.from(editorialPhotoBucket).remove([photo.path]);
    return "No pudimos guardar la noticia. Comprueba la conexión y vuelve a intentarlo.";
  }

  updateTag("noticias");
  revalidatePath("/admin");
  revalidatePath(`/noticias/${slug}`);
  redirect(status === "published" ? `/noticias/${slug}` : "/admin");
}
