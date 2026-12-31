"use client";
import { useEffect, useRef, useState } from "react";

const HOLD_MS = 300;

function Title({ children, className = "" }) {
  return (
    <h2 className={"slide-title monthsary-rise " + className} style={{ animationDelay: "0.35s" }}>
      {children}
    </h2>
  );
}

// Big slowly turning lily behind a slide
function LilyShape({ color, className }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className={"absolute pointer-events-none spin-flower " + className}>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d="M0 0C-14 -14 -36 -42 -20 -68C-14 -80 -5 -90 0 -100C5 -90 14 -80 20 -68C36 -42 14 -14 0 0Z" fill={color} transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}

function Together({ months, days }) {
  return (
    <>
      <LilyShape color="#ff9fb4" className="w-[150vmin] -right-[45vmin] -top-[35vmin]" />
      <div className="relative">
        <p className="text-sm font-bold uppercase tracking-widest monthsary-rise" style={{ animationDelay: "0.3s" }}>you and me</p>
        <p className="font-black leading-[0.85] mt-3" style={{ fontFamily: "serif", fontSize: "clamp(8rem, min(48vw, 34vh), 20rem)" }}>
          <Counter value={months} delay={0.4} />
        </p>
        <Title>{months === 1 ? "month" : "months"} together</Title>
        <p className="mt-5 text-base monthsary-rise" style={{ animationDelay: "1.4s" }}>
          that&apos;s {days.toLocaleString("en-US")} days, mahal
        </p>
      </div>
    </>
  );
}

// Counts up to `value` using a CSS counter.
function Counter({ value, delay }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="count" style={{ "--count-to": value, animationDelay: delay + "s" }} />
    </>
  );
}

const totalColors = ["#ffffff", "#ffd84d", "#ffc2d6"];

function Totals({ totals }) {
  return (
    <div className="w-full">
      <Title>look what we saved, mahal</Title>
      <div className="mt-8 flex flex-col gap-4">
        {totals.map(({ count, one, many }, i) => (
          <div
            key={many}
            className={"flex items-baseline gap-4 border-2 border-black px-5 py-2 text-black " + (i % 2 ? "from-right ml-8" : "from-left mr-8")}
            style={{ background: totalColors[i], boxShadow: "6px 6px 0 black", animationDelay: 0.6 + i * 0.35 + "s" }}
          >
            <span className="font-black leading-none" style={{ fontFamily: "serif", fontSize: "clamp(4rem, min(22vw, 14vh), 8rem)" }}>
              <Counter value={count} delay={0.8 + i * 0.35} />
            </span>
            <span className="text-lg md:text-2xl font-bold">{count === 1 ? one : many}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Three rows have to fit between the title and the buttons.
const photoSize = "clamp(4rem, 33vh - 128px, 36vw)";
const photoTilts = [-6, 4, 3, -5, -3, 6];

function Memories({ photos }) {
  return (
    <div className="w-full">
      <Title>remember these?</Title>
      <div className="mt-4 mx-auto grid grid-cols-2 md:grid-cols-3 justify-items-center gap-y-1" style={{ maxWidth: "min(100%, 74vh)" }}>
        {photos.map((photo, i) => (
          <div key={photo.id} className="photo-drop" style={{ animationDelay: 0.7 + i * 0.55 + "s", zIndex: i }}>
            <div
              className="bg-white border-2 border-black p-2 pb-6"
              style={{ boxShadow: "4px 4px 0 black", transform: `rotate(${photoTilts[i]}deg)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="a photo of us" draggable={false} className="object-cover bg-rose-100" style={{ width: photoSize, height: photoSize }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Biggest({ months }) {
  const top = months.reduce((best, month) => (month.count > best.count ? month : best));
  return (
    <div className="w-full">
      <p className="text-sm font-bold uppercase tracking-widest monthsary-rise" style={{ animationDelay: "0.3s" }}>our biggest month was</p>
      <Title className="mt-2">{top.date.toLocaleDateString("en-US", { month: "long" })}</Title>
      <div className="mt-10 flex items-end gap-3 border-b-2 border-black" style={{ height: "38vh" }}>
        {months.map((month, i) => (
          <div key={month.key} className="flex-1 h-full flex flex-col justify-end text-center">
            <span className="font-black text-xl md:text-3xl monthsary-rise" style={{ fontFamily: "serif", animationDelay: 1.2 + i * 0.15 + "s" }}>
              {month.count}
            </span>
            <div
              className="bar-grow border-2 border-b-0 border-black"
              style={{ height: (month.count / top.count) * 82 + "%", background: month === top ? "#ee5f98" : "#fffaf0", animationDelay: 0.6 + i * 0.15 + "s" }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-3 mt-2">
        {months.map((month) => (
          <span key={month.key} className="flex-1 text-center text-sm font-bold">
            {month.date.toLocaleDateString("en-US", { month: "short" })}
          </span>
        ))}
      </div>
      <p className="mt-6 text-base monthsary-rise" style={{ animationDelay: "1.8s" }}>
        {top.count} photos added in one month. grabe tayo.
      </p>
    </div>
  );
}

function Note({ note }) {
  const words = note.body.trim().split(/\s+/);
  const size = note.body.length > 110 ? "clamp(1.4rem, min(6.6vw, 4.2vh), 2.6rem)" : "clamp(2rem, min(9.5vw, 6vh), 4rem)";
  return (
    <div className="w-full">
      <p className="text-sm font-bold uppercase tracking-widest monthsary-rise" style={{ animationDelay: "0.3s", color: "#ffd84d" }}>
        from our notes, {new Date(note.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
      </p>
      <p className="mt-6 font-black leading-[1.15] break-words" style={{ fontFamily: "serif", fontSize: size }}>
        {words.map((word, i) => (
          <span key={i}>
            <span className="word-in max-w-full" style={{ animationDelay: 0.8 + i * 0.09 + "s" }}>{word}</span>{" "}
          </span>
        ))}
      </p>
    </div>
  );
}

function Song({ track }) {
  return (
    <div className="w-full flex flex-col items-center text-center">
      <Title>press play, mahal</Title>
      <div className="monthsary-rise mt-8 mb-10" style={{ animationDelay: "0.5s" }}>
        <div
          className="spin-slow rounded-full border-2 border-black flex items-center justify-center"
          style={{
            width: "min(66vw, 38vh)",
            height: "min(66vw, 38vh)",
            background: "conic-gradient(from 20deg, transparent 0 8%, #ffffff30 12%, transparent 17% 50%, #ffffff30 58%, transparent 64%), repeating-radial-gradient(circle, #161616 0 4px, #2b2b2b 5px 6px)",
          }}
        >
          <div className="relative rounded-full w-[36%] h-[36%] border-2 border-black flex items-center justify-center" style={{ background: "#ff9fb4" }}>
            <LilyShape color="#c2185f" className="inset-[8%]" />
            <span className="relative w-3 h-3 rounded-full bg-black" />
          </div>
        </div>
      </div>
      <iframe
        data-no-tap
        title="Our song on Spotify"
        src={"https://open.spotify.com/embed/track/" + track}
        className="w-full max-w-md rounded-xl"
        height="80"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      />
    </div>
  );
}

function Letter({ letter, isNew }) {
  const [opened, setOpened] = useState(false);

  if (!opened)
    return (
      <div className="w-full flex flex-col items-center text-center">
        <Title>{isNew ? "you've got a letter" : "a letter worth rereading"}</Title>
        <button data-no-tap onClick={() => setOpened(true)} className="envelope mt-12 cursor-pointer">
          <span className="envelope-nudge block">
            <svg viewBox="0 0 320 214" style={{ width: "min(80vw, 60vh)" }} aria-hidden="true">
              <rect x="8" y="8" width="310" height="204" fill="black" />
              <rect x="2" y="2" width="308" height="202" fill="#fffaf0" stroke="black" strokeWidth="3" />
              <path d="M2 204L122 96M310 204L190 96" stroke="black" strokeWidth="2.5" fill="none" />
              <path d="M2 2L156 124L310 2Z" fill="#ffe3ea" stroke="black" strokeWidth="3" strokeLinejoin="round" />
              <circle cx="156" cy="116" r="27" fill="#c2185f" stroke="black" strokeWidth="2.5" />
              <path d="M156 130C138 118 142 104 150 105C154 105 156 109 156 111C156 109 158 105 162 105C170 104 174 118 156 130Z" fill="#ffc2d6" />
            </svg>
          </span>
          <span className="block mt-6 text-base font-bold">tap to open</span>
        </button>
      </div>
    );

  return (
    <div
      data-no-tap
      tabIndex={0}
      className="monthsary-rise w-full max-w-lg overflow-y-auto overscroll-contain border-2 border-black p-6 md:p-10 text-left text-black"
      style={{
        maxHeight: "68vh",
        backgroundColor: "#fffafc",
        boxShadow: "6px 6px 0 black",
        backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, rgba(0,0,0,0.07) 31px, rgba(0,0,0,0.07) 32px)",
        backgroundAttachment: "local",
        touchAction: "pan-y",
      }}
    >
      <p className="text-sm text-gray-700 leading-8 whitespace-pre-wrap break-words">{letter.body}</p>
      <p className="mt-6 text-sm text-gray-600 font-bold text-right">— {letter.sender_name}</p>
    </div>
  );
}

const SLIDES = {
  together: { Content: Together, background: "#fb7185", color: "black" },
  totals: { Content: Totals, background: "#c2185f", color: "white" },
  memories: { Content: Memories, background: "#d3b5ff", color: "black" },
  biggest: { Content: Biggest, background: "#ffd84d", color: "black" },
  note: { Content: Note, background: "#1c0a14", color: "#ffd3e0" },
  song: { Content: Song, background: "#9fdcae", color: "black" },
  letter: { Content: Letter, background: "#ff8fab", color: "black" },
};

export default function MonthsarySlides({ slides, closing, onFinish, onClose }) {
  const [{ index, previous }, setPosition] = useState({ index: 0, previous: null });
  const [paused, setPaused] = useState(false);
  const pressedAt = useRef(null);
  const nextRef = useRef(null);

  const goTo = (target) => {
    if (closing || target < 0) return;
    if (target >= slides.length) onFinish();
    else setPosition({ index: target, previous: index });
  };

  useEffect(() => {
    nextRef.current.focus({ preventScroll: true });
  }, []);

  // On the window, because tapping a slide moves focus off the buttons.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") goTo(index + 1);
      if (e.key === "ArrowLeft") goTo(index - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // Tap the left side to go back, anywhere else to go on, hold to pause.
  const press = (e) => {
    if (e.target.closest("button, [data-no-tap]")) return;
    pressedAt.current = e.timeStamp;
    setPaused(true);
  };
  const release = (e) => {
    if (pressedAt.current === null) return;
    const held = e.timeStamp - pressedAt.current;
    pressedAt.current = null;
    setPaused(false);
    if (e.type !== "pointerup" || held > HOLD_MS) return;
    goTo(index + (e.clientX < window.innerWidth * 0.3 ? -1 : 1));
  };

  const { color } = SLIDES[slides[index].type];

  return (
    <div
      className={"deck absolute inset-0 overflow-hidden" + (paused ? " deck-paused" : "") + (closing ? " deck-closing" : "")}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      {slides.map((slide, i) => {
        // The last slide stays underneath while the new one opens over it.
        if (i !== index && i !== previous) return null;
        const { Content, background, color: textColor } = SLIDES[slide.type];
        return (
          <section
            key={slide.type}
            inert={i !== index}
            aria-label={`Slide ${i + 1} of ${slides.length}`}
            className={"slide absolute inset-0 overflow-hidden" + (previous !== null && previous > index ? " slide-back" : "")}
            style={{ background, color: textColor, zIndex: i === index ? 1 : 0 }}
          >
            <div className="h-full max-w-2xl mx-auto px-6 pt-16 pb-24 flex items-center">
              <Content {...slide} />
            </div>
          </section>
        );
      })}

      <div className="absolute top-0 inset-x-0 z-10 px-4 pt-3" style={{ color }}>
        <div className="flex gap-1.5" aria-hidden="true">
          {slides.map((slide, i) => (
            <div key={slide.type} className="relative flex-1 h-1 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-current opacity-25" />
              {i < index && <div className="absolute inset-0 bg-current" />}
              {i === index && (
                <div
                  className="deck-progress absolute inset-0 bg-current"
                  style={{ animationDuration: (slide.seconds ?? 0.6) + "s" }}
                  onAnimationEnd={() => slide.seconds && goTo(index + 1)}
                />
              )}
            </div>
          ))}
        </div>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-5 w-11 h-11 text-2xl leading-none cursor-pointer">
          ✕
        </button>
      </div>

      <div className="absolute bottom-0 inset-x-0 z-10 px-6 pb-6 flex justify-between max-w-2xl mx-auto pointer-events-none">
        <button onClick={() => goTo(index - 1)} className={"monthsary-button pointer-events-auto" + (index === 0 ? " invisible" : "")}>
          ← back
        </button>
        <button ref={nextRef} onClick={() => goTo(index + 1)} className="monthsary-button pointer-events-auto">
          next →
        </button>
      </div>
    </div>
  );
}
