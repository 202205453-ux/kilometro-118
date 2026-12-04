import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const editorialPhotoBucket = "portadas-km118";
const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
type UploadResult = { error: string } | { path: string; url: string };

async function matchesPhotoType(photo: File) {
  const bytes = new Uint8Array(await photo.slice(0, 12).arrayBuffer());
  if (photo.type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (photo.type === "image/png") return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
}

export async function uploadEditorialPhoto(
  supabase: SupabaseClient<Database>, userId: string, photo: FormDataEntryValue | null, description: string,
): Promise<UploadResult | null> {
  if (!(photo instanceof File) || !photo.size) return null;
  const extension = Object.hasOwn(extensions, photo.type) ? extensions[photo.type as keyof typeof extensions] : undefined;
  if (!extension || photo.size > 5 * 1024 * 1024 || !description || !(await matchesPhotoType(photo))) {
    return { error: "Selecciona una imagen JPG, PNG o WebP de hasta 5 MB y descríbela." };
  }
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const storage = supabase.storage.from(editorialPhotoBucket);
  const { error } = await storage.upload(path, photo, { contentType: photo.type });
  if (error) return { error: "No pudimos subir la imagen. Revisa el depósito de portadas o elige otra foto." };
  return { path, url: storage.getPublicUrl(path).data.publicUrl };
}

export function editorialPhotoUrl(path: string | null) {
  if (!path) return null;
  const url = URL.parse(path);
  const projectUrl = URL.parse(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  return url && projectUrl && url.origin === projectUrl.origin && url.pathname.startsWith(`/storage/v1/object/public/${editorialPhotoBucket}/`)
    ? url.href : null;
}
