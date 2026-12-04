"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { changeReaderBookmark } from "@/app/(public)/cuenta/actions";
import type { ReaderAccountState, ReaderIdentity } from "@/types/reader-account";
import { readerAuthChanged, toggleSavedArticle, useSavedArticles } from "./reader-storage";

type BookmarkContext = {
  account: ReaderIdentity | null;
  slugs: string[];
  mode: "loading" | "local" | "account" | "unavailable";
  toggle: (slug: string) => Promise<boolean>;
};

const ReaderBookmarks = createContext<BookmarkContext | null>(null);

export function ReaderBookmarksProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<ReaderAccountState>();
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(new Set<string>());
  const bookmarkVersion = useRef(0);
  const local = useSavedArticles();

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    let queued = false;

    // Use the server's session cookies so the browser never rotates refresh
    // tokens independently from the authenticated routes.
    async function refreshAccount() {
      if (pending) {
        queued = true;
        return;
      }
      pending = true;
      const version = bookmarkVersion.current;
      try {
        const response = await fetch("/cuenta/estado", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("No pudimos cargar la sesión");
        const state: ReaderAccountState = await response.json();
        if (controller.signal.aborted || queued) return;
        setFailed(false);
        setSnapshot((current) => {
          if (version !== bookmarkVersion.current && state.account && current?.account && current.account.id === state.account.id) {
            return { ...state, slugs: current.slugs };
          }
          return state;
        });
      } catch {
        if (!controller.signal.aborted && !queued) setFailed(true);
      } finally {
        pending = false;
        if (queued && !controller.signal.aborted) {
          queued = false;
          void refreshAccount();
        }
      }
    }

    window.addEventListener(readerAuthChanged, refreshAccount);
    window.addEventListener("focus", refreshAccount);
    void refreshAccount();
    return () => {
      controller.abort();
      window.removeEventListener(readerAuthChanged, refreshAccount);
      window.removeEventListener("focus", refreshAccount);
    };
  }, []);

  const account = snapshot?.account ?? null;
  const remoteSlugs = snapshot?.account ? snapshot.slugs : null;
  const mode = failed || (account && !remoteSlugs) ? "unavailable" : !snapshot ? "loading" : account ? "account" : "local";
  const slugs = mode === "local" ? local : remoteSlugs ?? [];

  async function toggle(slug: string) {
    if (mode === "local") return toggleSavedArticle(slug);
    if (mode !== "account" || !account) return false;
    const mutation = `${account.id}/${slug}`;
    if (inFlight.current.has(mutation)) return false;
    inFlight.current.add(mutation);
    try {
      const save = !slugs.includes(slug);
      if (!(await changeReaderBookmark(account.id, slug, save))) {
        window.dispatchEvent(new Event(readerAuthChanged));
        return false;
      }
      bookmarkVersion.current += 1;
      setSnapshot((current) => {
        if (!current?.account || current.account.id !== account.id || !current.slugs) return current;
        return {
          ...current,
          slugs: save ? [...new Set([...current.slugs, slug])] : current.slugs.filter((item) => item !== slug),
        };
      });
      return true;
    } finally {
      inFlight.current.delete(mutation);
    }
  }

  return <ReaderBookmarks.Provider value={{ account, slugs, mode, toggle }}>{children}</ReaderBookmarks.Provider>;
}

export function useReaderBookmarks() {
  const bookmarks = useContext(ReaderBookmarks);
  if (!bookmarks) throw new Error("ReaderBookmarksProvider is missing");
  return bookmarks;
}
