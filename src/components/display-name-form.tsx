"use client";

import { useActionState, useState } from "react";
import { saveDisplayName } from "@/app/(public)/cuenta/actions";
import { normalizeDisplayName } from "@/lib/display-name";

export function DisplayNameForm({ name }: { name: string | null }) {
  const [state, action, pending] = useActionState(saveDisplayName, {});
  const [value, setValue] = useState(name ?? "");
  const normalized = normalizeDisplayName(value);
  const unchanged = normalized === (state.savedName ?? name);
  return (
    <form className="editor-form profile-name-form" action={action}>
      <label>
        Nombre para mostrar
        <input name="displayName" value={value} onChange={(event) => setValue(event.target.value)} autoComplete="name"
          placeholder="¿Cómo quieres que te llamemos?" minLength={2} maxLength={60} required />
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.savedName && !state.error && unchanged && <p className="profile-feedback" role="status">Nombre guardado.</p>}
      <button className="solid-button" type="submit" disabled={pending || !normalized || unchanged}>
        {pending ? "Guardando…" : "Guardar nombre"}
      </button>
    </form>
  );
}
