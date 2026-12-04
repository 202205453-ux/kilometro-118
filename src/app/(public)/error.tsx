"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="container inner-page">
      <div className="empty-state"><h1>No pudimos cargar las noticias</h1><p>Vuelve a intentar en un momento.</p><button type="button" className="solid-button" onClick={reset}>Reintentar</button></div>
    </main>
  );
}
