"use client";

import { useActionState, useEffect, useState } from "react";
import { confirmReader, registerReader, signInReader } from "@/app/(public)/cuenta/actions";
import { readerAuthChanged } from "./reader-storage";

export function ReaderAccountSignal({ userId, name }: { userId: string | null; name: string | null }) {
  useEffect(() => {
    window.dispatchEvent(new Event(readerAuthChanged));
  }, [userId, name]);
  return null;
}

export function ReaderAccountForm({ enabled }: { enabled: boolean }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  return (
    <>
      <div className="account-options" role="group" aria-label="Acceso a la cuenta">
        <button className="filter-chip" aria-pressed={mode === "login"} type="button" onClick={() => setMode("login")}>Iniciar sesión</button>
        <button className="filter-chip" aria-pressed={mode === "register"} type="button" onClick={() => setMode("register")}>Crear cuenta</button>
      </div>
      {mode === "login" ? <Login enabled={enabled} /> : <Register enabled={enabled} onReturn={() => setMode("login")} />}
    </>
  );
}

function Login({ enabled }: { enabled: boolean }) {
  const [error, action, pending] = useActionState(signInReader, "");
  return (
    <form className="editor-form" action={action}>
      <label>Correo<input name="email" type="email" autoComplete="username" maxLength={254} required disabled={!enabled} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete="current-password" required disabled={!enabled} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="solid-button" type="submit" disabled={!enabled || pending}>{pending ? "Ingresando…" : "Entrar a mi cuenta"}</button>
    </form>
  );
}

function Register({ enabled, onReturn }: { enabled: boolean; onReturn: () => void }) {
  const [state, action, pending] = useActionState(registerReader, {});
  if (state.email) return <Confirm email={state.email} onReturn={onReturn} />;

  return (
    <form className="editor-form" action={action}>
      <label>Nombre para mostrar<input name="displayName" autoComplete="name" minLength={2} maxLength={60} required disabled={!enabled} /></label>
      <label>Correo<input name="email" type="email" autoComplete="email" maxLength={254} required disabled={!enabled} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required disabled={!enabled} /></label>
      <label>Repite la contraseña<input name="repeatPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required disabled={!enabled} /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="solid-button" type="submit" disabled={!enabled || pending}>{pending ? "Creando cuenta…" : "Registrarme"}</button>
    </form>
  );
}

function Confirm({ email, onReturn }: { email: string; onReturn: () => void }) {
  const [error, action, pending] = useActionState(confirmReader.bind(null, email), "");
  return (
    <form className="editor-form" action={action}>
      <p>Si el registro se completó, recibirás un código en <strong>{email}</strong>.</p>
      <label>Código de seis dígitos<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="solid-button" type="submit" disabled={pending}>{pending ? "Confirmando…" : "Confirmar correo"}</button>
      <button className="outline-button" type="button" onClick={onReturn}>Volver a inicio de sesión</button>
    </form>
  );
}
