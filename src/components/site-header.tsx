"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bookmark, MapPin, Menu, Moon, Search, Sun, UserRound, X } from "lucide-react";
import { Brand } from "./brand";
import { useReaderBookmarks } from "./reader-bookmarks";
import { setTheme, useTheme } from "./reader-storage";
import { firstName } from "@/lib/display-name";
import { ISSUE_LABEL, normalizeSearch } from "@/lib/edition";

export type SearchStory = { slug: string; title: string; subtitle?: string | null; excerpt: string; category: string };

const links = [
  { label: "Portada", href: "/" },
  { label: "Comunidad", href: "/categoria/comunidad" },
  { label: "Actualidad", href: "/categoria/actualidad" },
  { label: "Territorio", href: "/categoria/territorio" },
  { label: "Historia", href: "/categoria/historia" },
  { label: "Cultura", href: "/categoria/cultura" },
  { label: "Turismo", href: "/categoria/turismo" },
];

export function SiteHeader({ stories }: { stories: SearchStory[] }) {
  const path = usePathname();
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const menuOpen = openMenuPath === path;
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  const { account } = useReaderBookmarks();
  const accountLabel = account?.displayName ? firstName(account.displayName) : account ? "Mi cuenta" : "Iniciar sesión";
  const accountDescription = account?.displayName ? `Mi cuenta de ${account.displayName}` : account ? "Mi cuenta, sesión activa" : "Iniciar sesión";
  const normalized = normalizeSearch(query.trim());
  const results = normalized ? stories.filter((story) =>
    normalizeSearch([story.title, story.subtitle, story.excerpt, story.category].join(" ")).includes(normalized),
  ).slice(0, 8) : [];

  function openSearch() {
    setQuery("");
    dialog.current?.showModal();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    }

    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return (
    <header className="site-header">
      <div className="top-strip">
        <div className="container top-strip-inner">
          <span><MapPin size={13} aria-hidden="true" /> Arque, Cochabamba</span>
          <span><span className="top-edition-label">Edición universitaria</span><i aria-hidden="true" /><time dateTime="2026-12">{ISSUE_LABEL}</time></span>
        </div>
      </div>
      <div className="container masthead">
        <div className="masthead-identity">
          <Brand animate />
          <p>Valle, río y memoria <span>· Periódico de Arque</span></p>
        </div>
        <div className="header-actions">
          <button type="button" className="outline-button header-search" onClick={openSearch} ref={searchButton} aria-label="Buscar noticias">
            <Search size={18} aria-hidden="true" /><span>Buscar</span><kbd>Ctrl K</kbd>
          </button>
          <Link href="/guardadas" className="icon-button" aria-label="Noticias guardadas" title="Noticias guardadas"><Bookmark size={19} /></Link>
          <Link href="/cuenta" className="outline-button desktop-account" aria-label={accountDescription} title={accountDescription}>
            <UserRound size={19} aria-hidden="true" />
            <span>{accountLabel}</span>
            {account && <i className="account-status-dot" aria-hidden="true" />}
          </Link>
          <button type="button" className="icon-button theme-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"} title={theme === "dark" ? "Modo claro" : "Modo oscuro"}>
            <Moon className="theme-moon" size={19} aria-hidden="true" /><Sun className="theme-sun" size={19} aria-hidden="true" />
          </button>
          <button className="icon-button mobile-menu" type="button" aria-expanded={menuOpen} aria-controls="navigation" aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpenMenuPath(menuOpen ? null : path)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <div className={menuOpen ? "navigation-wrap is-open" : "navigation-wrap"}>
        <nav aria-label="Navegación principal" className="container navigation" id="navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined} onClick={() => setOpenMenuPath(null)}>{link.label}</Link>
          ))}
          <Link className="edition-link" href="/edicion" aria-current={path === "/edicion" ? "page" : undefined} onClick={() => setOpenMenuPath(null)}>
            La edición <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link className="mobile-account" href="/cuenta" aria-current={path === "/cuenta" ? "page" : undefined} onClick={() => setOpenMenuPath(null)}>
            <UserRound size={16} aria-hidden="true" /> <span>{accountLabel}</span>
            {account && <i className="account-status-dot" aria-hidden="true" />}
          </Link>
        </nav>
      </div>
      <dialog className="reader-dialog search-dialog" ref={dialog} aria-labelledby="search-label" onClose={() => searchButton.current?.focus({ preventScroll: true })}>
        <div className="dialog-heading">
          <h2 id="search-label">Buscar noticias</h2>
          <button className="icon-button" type="button" aria-label="Cerrar búsqueda" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <label className="search-field">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">Titular, tema o palabra clave</span>
          <input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Prueba con «Arque», «río» o «Puente María»" />
        </label>
        <div className="search-results">
          {!normalized && <p className="muted">Busca por titular, categoría o tema.</p>}
          {normalized && !results.length && <p role="status">No encontramos resultados para «{query.trim()}».</p>}
          {results.map((story) => (
            <Link key={story.slug} href={`/noticias/${story.slug}`} onClick={() => dialog.current?.close()}>
              <span><small>{story.category}</small><strong>{story.title}</strong></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </dialog>
    </header>
  );
}
