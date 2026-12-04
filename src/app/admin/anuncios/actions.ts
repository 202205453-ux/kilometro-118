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

export async function saveAnnouncement(id: string | null, _previous: string, form: FormData) {
  const access = await getEditorialAccess();
  if (access.status !== "ready") return "Tu cuenta no tiene acceso para gestionar anuncios.";
  if (id && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return "El anuncio no existe.";
  const { supabase, userId } = access;
  const title = input(form, "title");
  const message = input(form, "message");
  const placement = input(form, "placement");
  const link = input(form, "link");
  const label = input(form, "label");
  const imageAlt = input(form, "imageAlt");
  const active = form.get("active") === "on";

  if (!title || title.length > 100 || !message || message.length > 280) {
    return "Escribe un título y un mensaje dentro de los límites indicados.";
  }
  if (placement !== "home" && placement !== "article") return "Elige dónde se mostrará el anuncio.";
  const href = safeAnnouncementLink(link);
  if (link.length > 2048 || (link && (!href || !label)) || (!link && label) || label.length > 45) {
    return "Añade una dirección HTTPS o una ruta de este sitio y escribe el texto del botón.";
  }
  if (imageAlt.length > 220) return "La descripción de la imagen admite hasta 220 caracteres.";

  const { data: current, error: readError } = id
    ? await supabase.from("announcements").select("image_path, updated_at").eq("id", id).maybeSingle()
    : { data: null, error: null };
  if (id && (readError || !current || current.updated_at !== input(form, "version"))) {
    return "El anuncio cambió o no está disponible. Abre de nuevo el editor.";
  }
  const photo = await uploadEditorialPhoto(supabase, userId, form.get("photo"), imageAlt);
  if (photo && "error" in photo) return photo.error;
  const image = photo?.url ?? (form.get("removePhoto") === "on" ? null : current?.image_path ?? null);
  if (image && !imageAlt) return "Describe la imagen del anuncio.";

  const values = {
    title,
    message,
    placement,
    link_url: href,
    link_label: href ? label : null,
    image_path: image,
    image_alt: image ? imageAlt : null,
    is_active: active,
  } as const;
  const result = id && current
    ? await supabase.from("announcements").update(values).eq("id", id).eq("updated_at", current.updated_at).select("id").maybeSingle()
    : await supabase.from("announcements").insert(values).select("id").single();
  if (result.error || !result.data) {
    if (photo) await supabase.storage.from(editorialPhotoBucket).remove([photo.path]);
    return "No se guardó el anuncio. Revisa la conexión e inténtalo de nuevo.";
  }

  updateTag("anuncios");
  redirect("/admin/anuncios");
}
