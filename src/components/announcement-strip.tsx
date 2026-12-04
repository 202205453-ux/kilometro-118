import Image from "next/image";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { getAnnouncements, type Announcement } from "@/lib/announcements";

export async function AnnouncementStrip({ placement }: { placement: Announcement["placement"] }) {
  const announcements = await getAnnouncements(placement);
  if (!announcements.length) return null;

  return (
    <aside className="announcement-strip" aria-label="Anuncios">
      {announcements.map((ad) => (
        <section className="announcement-card" key={ad.id}>
          {ad.image_path && (
            <div className="announcement-image">
              <Image src={ad.image_path} alt={ad.image_alt ?? ""} fill sizes="(max-width: 500px) 100vw, 180px" />
            </div>
          )}
          <div className="announcement-copy">
            <p className="section-label"><Megaphone size={13} aria-hidden="true" /> Anuncio</p>
            <h2>{ad.title}</h2>
            <p>{ad.message}</p>
            {ad.link_url && ad.link_label && <a className="outline-button" rel="sponsored" href={ad.link_url}>{ad.link_label} <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </section>
      ))}
    </aside>
  );
}
