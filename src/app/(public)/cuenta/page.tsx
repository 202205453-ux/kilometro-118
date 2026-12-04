import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, Bookmark, LockKeyhole, UserRound } from "lucide-react";
import { ReaderAccountForm, ReaderAccountSignal } from "@/components/reader-account-form";
import { EditionLoader } from "@/components/edition-loader";
import { DisplayNameForm } from "@/components/display-name-form";
import { getAccountSession } from "@/lib/account-session";
import { getEditorialAccess } from "@/lib/editorial";
import { signOutReader } from "./actions";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <Suspense fallback={<EditionLoader label="Cargando tu cuenta…" />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  const session = await getAccountSession();
  const access = session.status === "ready" ? await getEditorialAccess() : null;
  const name = session.status === "ready" ? session.displayName : null;

  return (
    <main className="container inner-page account-page">
      <ReaderAccountSignal userId={session.status === "ready" ? session.user.id : null} name={name} />
      <div className="account-intro">
        <span className="account-emblem"><Bookmark size={28} aria-hidden="true" /></span>
        <p className="section-label">Kilómetro 118</p>
        <h1>Mi cuenta</h1>
        <p>Guarda tus noticias y retoma la lectura desde cualquier dispositivo. Puedes leer el periódico sin registrarte.</p>
        <Link className="back-link" href="/">Ir a la portada <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <section className="account-card" aria-labelledby="account-heading">
        {session.status === "ready" ? (
          <>
            <UserRound size={25} aria-hidden="true" />
            <h2 id="account-heading">{access?.status === "ready" ? "Cuenta editorial" : "Cuenta de lector"}</h2>
            {name && <p className="profile-greeting">Hola, {name}</p>}
            <p className="account-email">{session.user.email}</p>
            <p className="session-label"><span aria-hidden="true" /> Sesión activa</p>
            {!name && <p>Completa tu perfil con el nombre que quieres ver al entrar.</p>}
            <DisplayNameForm key={session.user.id} name={name} />
            <Link className="solid-button" href="/guardadas">Mis noticias guardadas <ArrowUpRight size={16} /></Link>
            {access?.status === "ready" && <Link className="outline-button" href="/admin">Abrir panel editorial</Link>}
            <form action={signOutReader}><button className="outline-button" type="submit">Cerrar sesión</button></form>
          </>
        ) : (
          <>
            <UserRound size={25} aria-hidden="true" />
            <h2 id="account-heading">Acceso de lectores</h2>
            {session.status === "unconfigured" && <p className="muted">El registro y el inicio de sesión aún no están habilitados.</p>}
            <ReaderAccountForm enabled={session.status !== "unconfigured"} />
            <Link className="account-editor-link" href="/admin"><LockKeyhole size={15} aria-hidden="true" /> Acceso del administrador</Link>
          </>
        )}
      </section>
    </main>
  );
}
