"use client";
import { useEffect, useRef, useState } from "react";
import { pickTheme, syncTheme, useTheme } from "@/lib/theme";
import { THEMES } from "@/lib/themes";

const STATUS = {
  idle: "changes it for both of us",
  saving: "saving...",
  saved: "saved for both of us ✓",
  failed: "couldn't share it, only changed on this device",
};

export default function ThemePicker() {
  const current = useTheme();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const latest = useRef(0);

  // Picks up the other person's choice on load and on coming back to the tab.
  useEffect(() => {
    syncTheme();
    const onVisible = () => {
      if (document.visibilityState === "visible") syncTheme();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = async (id) => {
    const pick = ++latest.current;
    setStatus("saving");
    const saved = await pickTheme(id);
    if (pick === latest.current) setStatus(saved ? "saved" : "failed");
  };

  return (
    <div ref={rootRef} className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div
          id="theme-panel"
          role="group"
          aria-label="Themes"
          className="w-64 max-h-[calc(100dvh-6rem)] overflow-y-auto border-2 border-ink bg-paper p-3 flex flex-col gap-1 text-ink"
          style={{ boxShadow: "4px 4px 0px var(--drop)" }}
        >
          {THEMES.map((theme) => {
            const active = theme.id === current.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(theme.id)}
                className={
                  "flex items-center gap-3 border-2 px-2 py-2 text-left text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors " +
                  (active ? "border-ink" : "border-transparent hover:border-ink/30")
                }
              >
                <span className="flex shrink-0 border-2 border-ink">
                  {theme.swatch.map((color) => (
                    <span key={color} className="w-4 h-6" style={{ background: color }} />
                  ))}
                </span>
                <span className="flex-1">{theme.name}</span>
                {active && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
          <p role="status" className="px-2 pt-2 text-xs text-ink-soft">{STATUS[status]}</p>
        </div>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? "theme-panel" : undefined}
        onClick={() => {
          setOpen(!open);
          setStatus("idle");
        }}
        className="border-2 border-ink bg-paper text-ink px-3 py-2 text-xs font-bold uppercase tracking-widest cursor-pointer hover:bg-ink hover:text-on-ink transition-colors"
        style={{ boxShadow: "3px 3px 0px var(--drop)" }}
      >
        {open ? "close" : "🎨 theme"}
      </button>
    </div>
  );
}
