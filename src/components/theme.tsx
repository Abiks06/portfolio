"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const THEME_EVENT = "portfolio:theme-change";

/**
 * Runs in <head> before first paint: applies a saved choice so a returning visitor never sees the
 * other theme flash. Without one, the page follows the system setting.
 */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function onThemeChange(fn: () => void) {
  window.addEventListener(THEME_EVENT, fn);
  return () => window.removeEventListener(THEME_EVENT, fn);
}

function apply(theme: Theme, remember: boolean) {
  document.documentElement.dataset.theme = theme;
  if (remember) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  // Follow the system until the visitor has chosen for themselves.
  const follow = () => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (!saved) apply(media.matches ? "dark" : "light", false);
  };
  media.addEventListener("change", follow);
  const off = onThemeChange(onChange);
  return () => {
    media.removeEventListener("change", follow);
    off();
  };
}

export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribe, currentTheme, () => "light" as Theme) === "dark";

  return (
    <button type="button" className="theme" aria-label="Dark mode" title="Dark mode" aria-pressed={dark} onClick={() => apply(dark ? "light" : "dark", true)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
}
