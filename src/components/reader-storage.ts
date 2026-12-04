"use client";

import { useSyncExternalStore } from "react";

const changeEvent = "km118-reader-change";
export const readerAuthChanged = "km118-auth-changed";
const storageKey = "km118-guardadas";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    window.dispatchEvent(new Event(changeEvent));
    return true;
  } catch {
    return false;
  }
}

export function useSavedArticles(): string[] {
  const snapshot = useSyncExternalStore(subscribe, () => read(storageKey), () => null);
  return parseSaved(snapshot);
}

function parseSaved(value: string | null): string[] {
  try {
    const items: unknown = JSON.parse(value ?? "[]");
    return Array.isArray(items) ? items.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function toggleSavedArticle(slug: string) {
  const items = parseSaved(read(storageKey));
  return save(storageKey, JSON.stringify(items.includes(slug) ? items.filter((item) => item !== slug) : [...items, slug]));
}

export function useTheme() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    () => "light",
  );
}

export function setTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  if (!save("km118-theme", theme)) window.dispatchEvent(new Event(changeEvent));
}
