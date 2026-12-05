import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div><Brand /><p>Periódico universitario de Arque, Cochabamba.</p></div>
        <nav aria-label="Enlaces del periódico">
          <Link href="/edicion">La edición <ArrowUpRight size={14} /></Link>
          <Link href="/guardadas">Guardadas <ArrowUpRight size={14} /></Link>
          <Link href="/cuenta">Mi cuenta <ArrowUpRight size={14} /></Link>
          <Link href="/admin">Panel editorial <ArrowUpRight size={14} /></Link>
        </nav>
      </div>
      <div className="container footer-line">
        <p>Comunicación Social · Universidad Mayor de San Simón</p>
        <p>Autora <strong>Nayely Noelia López Villca</strong></p>
      </div>
    </footer>
  );
}
