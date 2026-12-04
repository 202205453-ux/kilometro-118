import Link from "next/link";
import { ArrowUpRight, LockKeyhole, PencilLine, Plus } from "lucide-react";
import { EditorialLogin } from "@/components/editorial-login";
import { EditorialNavigation } from "@/components/editorial-navigation";
import { DisplayNameForm } from "@/components/display-name-form";
import { getEditorialAccess } from "@/lib/editorial";
import { signOut } from "./actions";

const labels = { draft: "Borrador", review: "En revisión", published: "Publicada", archived: "Archivada" } as const;

export default async function AdminPage() {
  const access = await getEditorialAccess();
  if (access.status !== "ready") return (
    <section className="admin-access rise-in">
      <LockKeyhole size={27} aria-hidden="true" />
      <div><p className="section-label">Panel editorial</p><h1>Acceso del administrador</h1></div>
      {access.status === "unconfigured" && <p>El acceso editorial se habilita al conectar Supabase.</p>}
      {(access.status === "signed-out" || access.status === "unconfigured") && <EditorialLogin enabled={access.status === "signed-out"} />}
      {access.status === "unavailable" && <p>No pudimos verificar tu perfil editorial. Revisa la conexión e inténtalo de nuevo.</p>}
      {access.status === "forbidden" && <p>Tu cuenta necesita un perfil editorial para administrar noticias.</p>}
      {(access.status === "forbidden" || access.status === "unavailable") && <form action={signOut}><button type="submit" className="outline-button">Cerrar sesión</button></form>}
    </section>
  );

  const { data, error } = await access.supabase.from("articles").select("id, title, slug, status")
    .order("updated_at", { ascending: false });
  return (
    <>
      <EditorialNavigation active="news" />
      <div className="admin-title">
        <div><p className="section-label">Panel editorial</p><h1>Noticias</h1><p>Hola, {access.displayName ?? access.profile.display_name}</p></div>
        <div className="admin-actions">
          <form action={signOut}><button className="outline-button" type="submit">Cerrar sesión</button></form>
          <Link className="solid-button" href="/admin/noticias/nueva"><Plus size={16} /> Nueva noticia</Link>
        </div>
      </div>
      {!access.displayName && (
        <section className="editor-fields profile-onboarding" aria-labelledby="profile-onboarding-title">
          <h2 id="profile-onboarding-title">Completa tu perfil</h2>
          <DisplayNameForm name={null} />
        </section>
      )}
      {error && <p className="form-error" role="alert">No pudimos cargar las noticias. Revisa las tablas de Supabase.</p>}
      {data?.length === 0 && <p className="empty-state">La redacción todavía no tiene noticias guardadas.</p>}
      {Boolean(data?.length) && <ul className="admin-article-list">
        {data?.map((article) => <li key={article.id}>
          <div><strong>{article.title}</strong><span className={`article-status status-${article.status}`}>{labels[article.status]}</span></div>
          <div className="admin-actions">
            {article.status === "published" && <Link href={`/noticias/${article.slug}`} className="icon-button" aria-label={`Ver: ${article.title}`}><ArrowUpRight size={17} /></Link>}
            <Link href={`/admin/noticias/${article.id}`} className="outline-button"><PencilLine size={16} /> Editar</Link>
          </div>
        </li>)}
      </ul>}
    </>
  );
}
