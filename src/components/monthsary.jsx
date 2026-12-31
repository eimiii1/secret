"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import MonthsarySlides from "@/components/monthsary-slides";
import { createBouquet } from "@/lib/bouquet";
import { MONTHSARY_DAY, buildSlides } from "@/lib/monthsary";
import "./monthsary.css";

const LEAVE_MS = 1500;
const DECK_CLOSE_MS = 800;
const STORAGE_KEY = "monthsary-seen";

let dismissed = false;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Uses the date on the visitor's own device. Add ?monthsary to any URL to
// preview it on another day.
function shouldShow() {
  if (dismissed) return false;
  if (new URLSearchParams(window.location.search).has("monthsary")) return true;
  const today = new Date();
  if (today.getDate() !== MONTHSARY_DAY) return false;
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== today.toDateString();
  } catch {
    return true;
  }
}

function dismiss() {
  dismissed = true;
  try {
    // Remembered per tab, so going between pages doesn't replay it.
    sessionStorage.setItem(STORAGE_KEY, new Date().toDateString());
  } catch {
    // Storage can be blocked; it will just play again on the next load.
  }
  listeners.forEach((listener) => listener());
}

export default function Monthsary() {
  const show = useSyncExternalStore(subscribe, shouldShow, () => false);
  return show ? <MonthsaryOverlay /> : null;
}

// Keeps keyboard focus inside the overlay.
function trapFocus(e) {
  const items = [...e.currentTarget.querySelectorAll("button, iframe, [tabindex='0']")].filter(
    (item) => !item.disabled && !item.closest("[inert]") && item.checkVisibility({ visibilityProperty: true })
  );
  const edge = e.shiftKey ? items[0] : items.at(-1);
  if (document.activeElement !== edge) return;
  e.preventDefault();
  (e.shiftKey ? items.at(-1) : items[0])?.focus();
}

function MonthsaryOverlay() {
  const canvasRef = useRef(null);
  const bouquetRef = useRef(null);
  // flowers -> slides -> finale
  const [phase, setPhase] = useState("flowers");
  const [slides, setSlides] = useState(null);
  const [deckOpen, setDeckOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let active = true;
    buildSlides().then((built) => active && setSlides(built));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bouquet = createBouquet(canvasRef.current, { still });
    bouquetRef.current = bouquet;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      active = false;
      bouquet.destroy();
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    if (phase === "slides") {
      // The slides cover the flowers, so stop drawing them once they're hidden.
      const timer = setTimeout(() => bouquetRef.current.pause(), DECK_CLOSE_MS);
      return () => clearTimeout(timer);
    }
    if (phase === "finale") {
      bouquetRef.current.resume();
      const timer = setTimeout(() => setDeckOpen(false), DECK_CLOSE_MS);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  useEffect(() => {
    if (!leaving) return;
    bouquetRef.current.scatter();
    const timer = setTimeout(dismiss, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLeaving(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSlides = () => {
    if (!slides?.length) return setPhase("finale");
    setDeckOpen(true);
    setPhase("slides");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Happy monthsary"
      className={"monthsary fixed inset-0 z-[100] overflow-hidden" + (leaving ? " monthsary-leaving" : "")}
      onKeyDown={(e) => {
        if (e.key === "Tab") trapFocus(e);
      }}
    >
      <div className="monthsary-bg absolute inset-0" />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />

      {phase === "flowers" && (
        <Screen
          small={new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}
          title="HAPPY MONTHSARY,"
          delay={3.4}
        >
          <button autoFocus disabled={!slides} onClick={openSlides} className="monthsary-button">
            {slides ? "see our wrapped →" : "wrapping it up..."}
          </button>
        </Screen>
      )}

      {phase === "finale" && (
        <Screen small="here's to the next one" title="I LOVE YOU," delay={0.6}>
          <div className="flex flex-wrap justify-center gap-4">
            {slides?.length > 0 && (
              <button onClick={openSlides} disabled={deckOpen} className="monthsary-button">
                ↺ replay
              </button>
            )}
            <button autoFocus onClick={() => setLeaving(true)} className="monthsary-button">
              open our scrapbook →
            </button>
          </div>
        </Screen>
      )}

      {deckOpen && (
        <MonthsarySlides
          slides={slides}
          closing={phase === "finale"}
          onFinish={() => setPhase("finale")}
          onClose={() => setLeaving(true)}
        />
      )}
    </div>
  );
}

function Screen({ small, title, delay, children }) {
  return (
    <div className="monthsary-screen relative h-full flex flex-col items-center justify-between text-center px-4 py-7 md:py-9">
      <div>
        <p className="monthsary-rise text-sm font-bold uppercase tracking-widest text-rose-600" style={{ animationDelay: delay + "s" }}>
          {small}
        </p>
        <h1
          className="monthsary-rise mt-3 text-[2rem] md:text-6xl font-black leading-none text-black"
          style={{ fontFamily: "serif", animationDelay: delay + 0.3 + "s" }}
        >
          {title} <span className="text-rose-400 max-md:portrait:block">MAHAL</span>
        </h1>
      </div>
      <div className="monthsary-rise" style={{ animationDelay: delay + 1 + "s" }}>{children}</div>
    </div>
  );
}
