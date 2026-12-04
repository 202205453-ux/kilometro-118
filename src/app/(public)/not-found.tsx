import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="container inner-page">
      <div className="empty-state"><h1>Página no encontrada</h1><p>El enlace puede haber cambiado o la noticia ya no está disponible.</p><Link className="solid-button" href="/"><ArrowLeft size={17} /> Volver a la portada</Link></div>
    </main>
  );
}
