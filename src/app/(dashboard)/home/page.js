"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme";

const HEART_COUNT = 12;

function FloatingHeart({ emoji, style }) {
  return (
    <span className="absolute animate-bounce pointer-events-none select-none" style={style}>
      {emoji}
    </span>
  );
}

function Navbar() {
  const sections = ["gallery", "notes", "letters"];
  return (
    <nav className="sticky top-0 z-50 w-full border-b-2 border-ink" style={{ background: "var(--bg-hero)" }}>
      <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
        <span className="font-black text-sm md:text-lg tracking-tight text-ink" style={{ fontFamily: "serif" }}>
          for nigga
        </span>
        <div className="flex gap-4 md:gap-6">
          {sections.map((section) => (
            <a
              key={section}
              href={"#" + section}
              className="text-xs font-bold uppercase tracking-widest text-ink hover:text-pop transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {section}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  const { id: theme, floaters } = useTheme();
  const [heartPositions, setHeartPositions] = useState([]);
  useEffect(() => {
    setHeartPositions(
      Array.from({ length: HEART_COUNT }, () => ({
        left: Math.random() * 90 + "%",
        top: Math.random() * 90 + "%",
        fontSize: Math.random() * 20 + 10 + "px",
        animationDelay: Math.random() * 2 + "s",
        animationDuration: Math.random() * 2 + 1 + "s",
        opacity: Math.random() * 0.5 + 0.2,
      }))
    );
  }, []);

  return (
    <section className="relative min-h-screen overflow-hidden flex items-center" style={{ background: "var(--bg-hero)" }}>
      {heartPositions.map((style, i) => (
        <FloatingHeart key={i} emoji={floaters[i % floaters.length]} style={style} />
      ))}
      <div className="relative z-10 max-w-5xl mx-auto px-6 w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center py-20">
        <div className="flex flex-col gap-4 text-center md:text-left items-center md:items-start">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-pop">nigga yarn?</p>
          <h1 className="text-6xl md:text-8xl font-black leading-none text-ink" style={{ fontFamily: "serif" }}>
            HI,<br />
            <span className="text-pop">MAHAL</span>
          </h1>
          <p className="text-sm text-ink-mid max-w-xs leading-relaxed mt-2">
            sana basahin mo to nigga
          </p>
          <div
            className="mt-4 w-full bg-ink text-on-ink text-xs font-bold uppercase tracking-widest py-2 overflow-hidden whitespace-nowrap"
            style={{ transform: "rotate(-1deg)" }}
          >
            <span className="inline-block animate-marquee">
              nagngangawngaw yan lods solid high protein parang makahiya android pa grabe &nbsp;&nbsp;&nbsp; nagngangawngaw yan lods solid high protein parang makahiya android pa grabe &nbsp;&nbsp;&nbsp;
            </span>
          </div>
        </div>

        <div className="flex justify-center items-center relative">
          <div
            className="relative w-56 h-64 md:w-72 md:h-80"
            style={{
              border: "3px solid var(--ink)",
              background: "var(--paper)",
              padding: "10px 10px 40px 10px",
              boxShadow: "6px 6px 0px var(--drop)",
              transform: "rotate(2deg)",
            }}
          >
            <div className="w-full h-full relative">
              <img src="/meandmybaby.jpg" alt="us" className="w-full h-full object-cover" />
            </div>
            <p className="absolute bottom-2 left-0 right-0 text-center text-xs font-bold text-ink-faint uppercase tracking-widest">
              nigga
            </p>
          </div>
          <div
            className="absolute -top-4 -right-2 md:-right-4 bg-pop text-on-pop text-xs font-black px-3 py-1 rounded-full border-2 border-ink"
            style={{ transform: "rotate(12deg)" }}
          >
            you're loved!
          </div>
          {theme === "kuromi" && (
            <img
              src="/kuromi.gif"
              alt=""
              className="absolute -bottom-12 -left-4 md:-left-8 w-32 md:w-40 pointer-events-none"
            />
          )}
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [photos, setPhotos] = useState([]);
  useEffect(() => {
    const fetchImages = async () => {
      const res = await fetch("/api/gallery");
      const data = await res.json();
      setPhotos(data.photos);
    };
    fetchImages();
  }, []);

  const rotations = [-2, 1.5, -1, 2.5, -1.5, 1];
  return (
    <section id="gallery" className="px-4 md:px-6 py-16 md:py-24" style={{ background: "var(--bg-gallery)" }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end justify-between mb-8 md:mb-12">
          <div className="flex items-end gap-4">
            <h2 className="text-4xl md:text-6xl font-black text-ink leading-none" style={{ fontFamily: "serif" }}>
              GALLERY
            </h2>
            <span className="text-pop text-2xl md:text-4xl mb-1">✦</span>
          </div>
          <a href="/gallery" className="text-xs font-bold uppercase tracking-widest border-2 border-ink px-3 py-2 hover:bg-ink hover:text-on-ink transition-colors">
            see all →
          </a>
        </div>
        {photos.length === 0 ? (
          <p className="text-center text-xs font-bold uppercase tracking-widest text-ink-ghost mt-20">no photos yet</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
            {photos.slice(0, 6).map((photo, i) => (
              <div
                key={i}
                className="flex flex-col items-center"
                style={{ transform: "rotate(" + rotations[i] + "deg)" }}
              >
                <div style={{ background: "var(--paper)", border: "2px solid var(--ink)", padding: "8px 8px 28px 8px", boxShadow: "4px 4px 0px var(--drop)" }}>
                  <div className="aspect-square overflow-hidden" style={{ minWidth: 100, minHeight: 100 }}>
                    <img src={photo.url} alt="photo" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const noteColors = ["var(--card-pink)", "var(--card-blue)", "var(--card-green)"];
const noteBorders = ["var(--pin-1)", "var(--pin-2)", "var(--pin-3)"];

function Notes() {
  const [notes, setNotes] = useState([])

  useEffect(() => {
    const fetchNotes = async () => {
      const res = await fetch('/api/notes')
      const data = await res.json()
      setNotes(data.notes)
    }

    fetchNotes()
  }, [])

  return (
    <section id="notes" className="px-4 md:px-6 py-16 md:py-24" style={{ background: "var(--bg-notes)" }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end justify-between mb-8 md:mb-12">
          <div className="flex items-end gap-4">
            <h2 className="text-4xl md:text-6xl font-black text-ink leading-none" style={{ fontFamily: "serif" }}>
              NOTES
            </h2>
            <span className="text-pop-2 text-2xl md:text-4xl mb-1">✦</span>
          </div>
          <a href="/notes" className="text-xs font-bold uppercase tracking-widest border-2 border-ink px-3 py-2 hover:bg-ink hover:text-on-ink transition-colors">
            see all →
          </a>
        </div>
        {notes.length === 0 ? (
          <p>no notes yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {notes.slice(0, 3).map((note, i) => (
              <div
                key={i}
                className="relative p-6 flex flex-col gap-3"
                style={{
                  background: noteColors[i],
                  border: "2px solid var(--ink)",
                  boxShadow: "4px 4px 0px var(--drop)",
                  transform: i % 2 === 0 ? "rotate(-1deg)" : "rotate(1deg)",
                }}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-ink" style={{ background: noteBorders[i] }} />
                <p className="text-xs font-black uppercase tracking-widest text-ink">{note.title}</p>
                <p className="text-sm text-ink-soft leading-relaxed">{note.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const letterBgs = ["var(--card-pink)", "var(--card-purple)", "var(--card-rose)"];

function Letters() {
  const [letters, setLetters] = useState([]);

  useEffect(() => {
    const fetchLetters = async () => {
      const res = await fetch("/api/letters");
      const data = await res.json();
      setLetters(data.letters);
    };
    fetchLetters();
  }, []);

  return (
    <section id="letters" className="px-4 md:px-6 py-16 md:py-24" style={{ background: "var(--bg-letters)" }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end justify-between mb-8 md:mb-12">
          <div className="flex items-end gap-4">
            <h2 className="text-4xl md:text-6xl font-black text-ink leading-none" style={{ fontFamily: "serif" }}>
              LETTERS
            </h2>
            <span className="text-pop-3 text-2xl md:text-4xl mb-1">✦</span>
          </div>
          <a href="/letters" className="text-xs font-bold uppercase tracking-widest border-2 border-ink px-3 py-2 hover:bg-ink hover:text-on-ink transition-colors">
            see all →
          </a>
        </div>

        {letters.length === 0 ? (
          <p className="text-center text-xs font-bold uppercase tracking-widest text-ink-ghost mt-20">no letters yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {letters.slice(0, 3).map((letter, i) => (
              <div
                key={letter.id}
                className="relative p-8 flex flex-col gap-4"
                style={{
                  background: letterBgs[i % letterBgs.length],
                  border: "2px solid var(--ink)",
                  boxShadow: "4px 4px 0px var(--drop)",
                  backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, var(--line) 27px, var(--line) 28px)",
                  transform: i % 2 === 0 ? "rotate(-0.5deg)" : "rotate(0.5deg)",
                }}
              >
                <p className="text-sm text-ink-soft leading-7 flex-1 line-clamp-4">{letter.body}</p>
                <div className="flex items-center justify-between mt-4 border-t border-ink/10 pt-4">
                  <p className="text-xs text-ink-faint font-bold">— {letter.sender_name}</p>
                  <p className="text-xs text-ink-faint font-bold">{new Date(letter.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="relative">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: inline-block;
          animation: marquee 12s linear infinite;
        }
      `}</style>
      <Navbar />
      <Hero />
      <Gallery />
      <Notes />
      <Letters />
    </div>
  );
}
