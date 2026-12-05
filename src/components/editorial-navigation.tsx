import Link from "next/link";
import { Megaphone, Newspaper } from "lucide-react";

export function EditorialNavigation({ active }: { active: "news" | "announcements" }) {
  return (
    <nav className="editorial-navigation" aria-label="Secciones del panel">
      <Link className="outline-button" aria-current={active === "news" ? "page" : undefined} href="/admin" prefetch={false}>
        <Newspaper size={16} aria-hidden="true" /> Noticias
      </Link>
      <Link className="outline-button" aria-current={active === "announcements" ? "page" : undefined} href="/admin/anuncios" prefetch={false}>
        <Megaphone size={16} aria-hidden="true" /> Anuncios
      </Link>
    </nav>
  );
}
