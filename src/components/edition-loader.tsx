export function EditionLoader({ label = "Cargando noticias…" }: { label?: string }) {
  return (
    <div className="container page-loader" role="status">
      <span className="loader-number" aria-hidden="true">118</span>
      <span>{label}</span>
      <div className="loader-track" aria-hidden="true"><span /></div>
    </div>
  );
}
