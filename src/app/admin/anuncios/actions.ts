"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { safeAnnouncementLink } from "@/lib/announcements";
import { getEditorialAccess } from "@/lib/editorial";
import { editorialPhotoBucket, uploadEditorialPhoto } from "@/lib/editorial-photo";

function input(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export type AnnouncementSaveError = string | { signIn: true };

export async function saveAnnouncement(id: string | null, _previous: AnnouncementSaveError, form: FormData): Promise<AnnouncementSaveError> {
  const access = await getEditorialAccess();
  if (access.status === "unavailable") return "No pudimos verificar tu sesión en este momento. Espera unos segundos y vuelve a guardar.";
  if (access.status === "signed-out") return { signIn: true };
  if (access.status !== "ready") return "Tu cuenta no tiene acceso para gestionar anuncios.";
  if (id && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return "El anuncio no existe.";
  const { supabase, userId } = access;
  const title = input(form, "title");
  const message = input(form, "message");
  const placement = input(form, "placement");
  const link = input(form, "link");
  const label = input(form, "label");
  const imageAlt = input(form, "imageAlt");
  const intent = input(form, "intent");

  if (!title || title.length > 100 || !message || message.length > 280) {
    return "Escribe un título y un mensaje dentro de los límites indicados.";
  }
  if (placement !== "home" && placement !== "article") return "Elige dónde se mostrará el anuncio.";
  if (intent !== "publish" && intent !== "draft") return "Elige si quieres publicar o guardar el anuncio.";
  const href = safeAnnouncementLink(link);
  if (link && (!href || href.length > 2048)) {
    return "El enlace debe comenzar por https:// o ser una ruta del periódico, como /edicion.";
  }
  if (label.length > 45) return "El texto del botón admite hasta 45 caracteres.";
  if (imageAlt.length > 220) return "La descripción de la imagen admite hasta 220 caracteres.";

  const { data: current, error: readError } = id
    ? await supabase.from("announcements").select("image_path, updated_at").eq("id", id).maybeSingle()
    : { data: null, error: null };
  if (id && (readError || !current || current.updated_at !== input(form, "version"))) {
    return "El anuncio cambió o no está disponible. Abre de nuevo el editor.";
  }
  const photoDescription = imageAlt || title;
  const photo = await uploadEditorialPhoto(supabase, userId, form.get("photo"), photoDescription);
  if (photo && "error" in photo) return photo.error;
  const image = photo?.url ?? (form.get("removePhoto") === "on" ? null : current?.image_path ?? null);

  const values = {
    title,
    message,
    placement,
    link_url: href,
    link_label: href ? label || "Más información" : null,
    image_path: image,
    image_alt: image ? photoDescription : null,
    is_active: intent === "publish",
  } as const;
  const result = id && current
    ? await supabase.from("announcements").update(values).eq("id", id).eq("updated_at", current.updated_at).select("id").maybeSingle()
    : await supabase.from("announcements").insert(values).select("id").single();
  if (result.error || !result.data) {
    if (photo) await supabase.storage.from(editorialPhotoBucket).remove([photo.path]);
    if (!result.error) return "El anuncio cambió mientras lo editabas. Abre de nuevo el editor.";
    console.error("Error al guardar un anuncio en Supabase", result.error.code);
    if (result.error.code === "42501") return "Supabase rechazó el guardado por falta de permisos editoriales.";
    return "No se guardó el anuncio. Vuelve a intentarlo.";
  }

  updateTag("anuncios");
  redirect(`/admin/anuncios?guardado=${result.data.id}`);
}
