import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, CheckCircle2, PencilLine } from "lucide-react";
import { redirect } from "next/navigation";
import { AnnouncementForm } from "@/components/announcement-form";
import { EditionLoader } from "@/components/edition-loader";
import { EditorialNavigation } from "@/components/editorial-navigation";
import { getEditorialAccess } from "@/lib/editorial";

type PageProps = { searchParams: Promise<{ editar?: string; guardado?: string }> };

export default function AnnouncementsPage(props: PageProps) {
  return (
    <Suspense fallback={<EditionLoader label="Cargando anuncios…" />}>
      <AnnouncementsContent {...props} />
    </Suspense>
  );
}

async function AnnouncementsContent({ searchParams }: PageProps) {
  const access = await getEditorialAccess();
  if (access.status === "unavailable") {
    return (
      <>
        <EditorialNavigation active="announcements" />
        <p className="form-error" role="alert">No pudimos verificar tu sesión en este momento. <a className="back-link" href="/admin/anuncios">Volver a intentar</a></p>
      </>
    );
  }
  if (access.status !== "ready") redirect("/admin");

  const { editar, guardado } = await searchParams;
  const { data, error } = await access.supabase.from("announcements").select("*").order("updated_at", { ascending: false });
  const selected = data?.find((ad) => ad.id === editar);
  const saved = data?.find((ad) => ad.id === guardado);
  return (
    <>
      <EditorialNavigation active="announcements" />
      <div className="admin-title"><div><p className="section-label">Panel editorial</p><h1>Anuncios</h1></div></div>
      {saved && (
        <p className="announcement-save-notice" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{saved.is_active
            ? saved.placement === "home" ? "Anuncio publicado en la portada." : "Anuncio publicado al final de las noticias."
            : "Anuncio guardado como borrador."}</span>
          {saved.is_active && saved.placement === "home" && <Link className="back-link" href="/#publicidad">Ver publicidad <ArrowUpRight size={15} aria-hidden="true" /></Link>}
        </p>
      )}
      {error ? <p role="alert" className="form-error">No pudimos cargar los anuncios. Revisa que la migración de anuncios esté aplicada.</p> : (
        <div className="announcement-admin-grid">
          <section aria-label="Anuncios guardados">
            {!data?.length ? <p className="empty-state">Todavía no hay anuncios. Crea uno desde el formulario.</p> : (
              <ul className="admin-article-list">
                {data.map((ad) => (
                  <li key={ad.id}>
                    <div>
                      <strong>{ad.title}</strong>
                      <span className={`article-status${ad.is_active ? " status-published" : ""}`}>{ad.is_active ? "Publicado" : "Borrador"} · {ad.placement === "home" ? "Portada" : "Detalle de noticia"}</span>
                    </div>
                    <Link className="outline-button" href={`/admin/anuncios?editar=${ad.id}`} prefetch={false} aria-label={`Editar ${ad.title}`}><PencilLine size={16} /> Editar</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {editar && !selected ? <p className="form-error" role="alert">El anuncio seleccionado ya no está disponible. <Link className="back-link" href="/admin/anuncios" prefetch={false}>Volver a anuncios</Link></p> :
            <AnnouncementForm key={selected ? `${selected.id}-${selected.updated_at}` : saved?.id ?? "new"} announcement={selected} />}
        </div>
      )}
    </>
  );
}
