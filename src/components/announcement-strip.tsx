import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { AnnouncementCarousel } from "@/components/announcement-carousel";
import { getAnnouncements, type Announcement } from "@/lib/announcements";

const localPromotions = [
  {
    id: "recorrer-arque",
    title: "Arque para recorrer",
    message: "Del centro del pueblo al valle. Explora las rutas, paisajes y relatos de Arque.",
    image_path: "/images/kilometro118/page-15-x132.webp",
    image_alt: "Valle de Arque con río, parcelas y serranías.",
    link_url: "/noticias/caminar-arque-del-pueblo-al-bosque-encantado",
    link_label: "Explorar la guía",
  },
  {
    id: "sabores-arque",
    title: "Sabores de Arque",
    message: "Pan, flores y maíz. Descubre los ingredientes que cuentan la historia de la mesa arqueña.",
    image_path: "/images/kilometro118/page-14-x123.webp",
    image_alt: "Plato servido en Arque con arroz, pollo guisado, papa y verduras.",
    link_url: "/noticias/pan-flor-y-maiz-en-la-mesa-arquena",
    link_label: "Conocer sus sabores",
  },
  {
    id: "edicion-118",
    title: "Kilómetro 118 en papel",
    message: "Recorre el índice de la edición universitaria y las historias que le dan voz al valle.",
    image_path: "/images/kilometro118/page-02-x25.webp",
    image_alt: "Letrero de bienvenida a Arque junto al valle y las montañas.",
    link_url: "/edicion",
    link_label: "Abrir la edición",
  },
] as const;

type PublicAd = Awaited<ReturnType<typeof getAnnouncements>>[number];

function AnnouncementCard({ ad, sample = false }: { ad: PublicAd; sample?: boolean }) {
  const cta = ad.link_label && <>{ad.link_label} <ArrowUpRight size={16} aria-hidden="true" /></>;

  return (
    <section className={`announcement-card${sample ? " announcement-sample" : ""}`}>
      {ad.image_path && (
        <div className="announcement-image">
          <Image src={ad.image_path} alt={ad.image_alt ?? ""} fill sizes="(max-width: 500px) 86vw, 250px" />
        </div>
      )}
      <div className="announcement-copy">
        <p className="section-label"><Megaphone size={13} aria-hidden="true" /> {sample ? "Publicidad de muestra" : "Publicidad"}</p>
        <h3>{ad.title}</h3>
        <p>{ad.message}</p>
        {ad.link_url && cta && (sample
          ? <Link className="outline-button" href={ad.link_url}>{cta}</Link>
          : <a className="outline-button" rel="sponsored" href={ad.link_url}>{cta}</a>)}
      </div>
    </section>
  );
}

export async function AnnouncementStrip({ placement }: { placement: Announcement["placement"] }) {
  await connection();
  const announcements = await getAnnouncements(placement);
  if (placement === "home") {
    const sample = !announcements.length;
    const ads = sample ? localPromotions : announcements;
    return (
      <AnnouncementCarousel sample={sample}>
        {ads.map((ad) => <li key={ad.id}><AnnouncementCard ad={ad} sample={sample} /></li>)}
      </AnnouncementCarousel>
    );
  }

  if (!announcements.length) return null;

  return (
    <aside className="announcement-strip" aria-label="Publicidad">
      <h2 className="sr-only">Espacio publicitario</h2>
      {announcements.map((ad) => <AnnouncementCard key={ad.id} ad={ad} />)}
    </aside>
  );
}
