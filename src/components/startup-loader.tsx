"use client";

import { useEffect, useState } from "react";

export function StartupLoader() {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    let frame = 0;
    function finish() {
      frame = window.requestAnimationFrame(() => setFinished(true));
    }

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => {
      window.removeEventListener("load", finish);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`startup-loader${finished ? " startup-loader-done" : ""}`} aria-hidden={finished}>
      <div className="startup-content" role="status">
        <span className="startup-brand">KILÓMETRO <strong>118</strong></span>
        <span>Cargando el periódico…</span>
        <div className="loader-track" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
