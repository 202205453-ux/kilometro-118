"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAccountSession } from "@/lib/account-session";
import { normalizeDisplayName } from "@/lib/display-name";
import { createClient } from "@/lib/supabase/server";

type SignupState = { error?: string; email?: string };
type DisplayNameState = { error?: string; savedName?: string };

function emailInput(form: FormData) {
  const value = form.get("email");
  return typeof value === "string" && value.length <= 254 ? value.trim().toLowerCase() : "";
}

export async function signInReader(_previous: string, form: FormData) {
  const supabase = await createClient();
  if (!supabase) return "El acceso con cuenta todavía no está disponible.";
  const email = emailInput(form);
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password || password.length > 512) {
    return "Escribe tu correo y contraseña.";
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return "Revisa tu correo y contraseña e inténtalo de nuevo.";
  redirect("/cuenta");
}

export async function registerReader(_previous: SignupState, form: FormData): Promise<SignupState> {
  const supabase = await createClient();
  if (!supabase) return { error: "El registro todavía no está disponible." };
  const displayName = normalizeDisplayName(form.get("displayName"));
  if (!displayName) return { error: "Escribe un nombre de entre 2 y 60 caracteres." };
  const email = emailInput(form);
  const password = form.get("password");
  if (!email || typeof password !== "string" || password.length < 8 || new TextEncoder().encode(password).length > 72) {
    return { error: "Escribe un correo válido y una contraseña de entre 8 y 72 bytes." };
  }
  if (password !== form.get("repeatPassword")) return { error: "Las contraseñas no coinciden." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error && error.code !== "user_already_exists") {
    if (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
      return { error: "Espera un momento antes de volver a pedir un código." };
    }
    return { error: "No pudimos iniciar el registro. Revisa tus datos o inténtalo más tarde." };
  }
  if (data.session) redirect("/cuenta");
  return { email };
}

export async function confirmReader(email: string, _previous: string, form: FormData) {
  const supabase = await createClient();
  if (!supabase) return "La confirmación de la cuenta todavía no está disponible.";
  const token = form.get("code");
  if (typeof token !== "string" || !/^\d{6}$/.test(token.trim())) return "Escribe los seis números del código.";
  const { error } = await supabase.auth.verifyOtp({ email, token: token.trim(), type: "email" });
  if (error) return "El código no es válido o ya venció. Revisa tu correo o solicita otro registro.";
  redirect("/cuenta");
}

export async function signOutReader() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut({ scope: "local" });
  redirect("/cuenta");
}

export async function saveDisplayName(_previous: DisplayNameState, form: FormData): Promise<DisplayNameState> {
  const session = await getAccountSession();
  if (session.status !== "ready") return { error: "Inicia sesión para guardar tu nombre." };
  const displayName = normalizeDisplayName(form.get("displayName"));
  if (!displayName) return { error: "Escribe un nombre de entre 2 y 60 caracteres." };

  const { error } = await session.supabase.auth.updateUser({ data: { display_name: displayName } });
  if (error) return { error: "No pudimos guardar tu nombre. Inténtalo de nuevo." };

  revalidatePath("/cuenta");
  revalidatePath("/admin");
  return { savedName: displayName };
}

export async function changeReaderBookmark(userId: string, slug: string, save: boolean) {
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,160}$/.test(slug) || typeof save !== "boolean") return false;
  const session = await getAccountSession();
  if (session.status !== "ready" || session.user.id !== userId) return false;

  const { error } = save
    ? await session.supabase.from("reader_bookmarks").insert({ article_slug: slug })
    : await session.supabase.from("reader_bookmarks").delete().eq("user_id", userId).eq("article_slug", slug);
  return !error || (save && error.code === "23505");
}
