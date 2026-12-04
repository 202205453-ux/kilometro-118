"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function EditorialLogin({ enabled }: { enabled: boolean }) {
  const [error, action, pending] = useActionState(signIn, "");
  return <form className="editor-form login-form" action={action}>
    <label>Correo<input type="email" name="email" autoComplete="username" maxLength={254} required disabled={!enabled} /></label>
    <label>Contraseña<input type="password" name="password" autoComplete="current-password" required disabled={!enabled} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button type="submit" className="solid-button" disabled={!enabled || pending}>{pending ? "Ingresando…" : "Entrar al panel"}</button>
  </form>;
}
