import { useSyncExternalStore } from "react";
import { DEFAULT_THEME, STORAGE_KEY, THEMES, isTheme } from "@/lib/themes";

const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getTheme = () => document.documentElement.dataset.theme ?? DEFAULT_THEME;

export function useTheme() {
  const id = useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME);
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

function applyTheme(id) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Storage can be blocked; the shared theme still loads from the server.
  }
  listeners.forEach((listener) => listener());
}

let picks = 0;
let pendingSaves = 0;
let lastSave = Promise.resolve();

// Loads the theme we share. Ignored if one was picked here in the meantime.
export async function syncTheme() {
  if (pendingSaves) return;
  const before = picks;
  try {
    const res = await fetch("/api/theme");
    if (!res.ok) return;
    const { theme } = await res.json();
    if (picks === before && isTheme(theme) && theme !== getTheme()) applyTheme(theme);
  } catch {
    // Offline; keep the last theme.
  }
}

// Applies right away, then saves for both of us. Resolves to whether it saved.
export function pickTheme(id) {
  picks++;
  pendingSaves++;
  applyTheme(id);
  // One at a time, so quick taps are saved in the order they were made.
  lastSave = lastSave.then(async () => {
    try {
      const res = await fetch("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: id }),
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      pendingSaves--;
    }
  });
  return lastSave;
}
