"use client";
import { useState, useEffect } from "react";

const noteColors = [
  "var(--card-pink)",
  "var(--card-blue)",
  "var(--card-green)",
  "var(--card-yellow)",
  "var(--card-purple)",
  "var(--card-rose)",
];
const pinColors = [
  "var(--pin-1)",
  "var(--pin-2)",
  "var(--pin-3)",
  "var(--pin-4)",
  "var(--pin-5)",
  "var(--pin-6)",
];

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNotes = async () => {
      const res = await fetch("/api/notes");
      const data = await res.json();
      setNotes(data.notes);
    };

    fetchNotes();
  }, []);

  const handleSubmit = async (e) => {
    try {
      const res = await fetch("/api/notes", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, body }),
      });

      if (res.ok) {
        const refreshed = await fetch('/api/notes')
        const refreshedData = await refreshed.json()
        setNotes(refreshedData.notes)
        setTitle("")
        setBody("")
        setShowForm(false)
      }
    } catch (error) {
      console.log(error.message)
      setError(error.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setNotes(prev => prev.filter(n => n.id !== id))
      }
    } catch (error) {
      console.log(error.message)
      setError(error.message)
    }
  }

  return (
    <div
      className="min-h-screen px-4 md:px-6 py-8 md:py-12"
      style={{ background: "var(--bg-notes)" }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end justify-between mb-8 md:mb-12">
          <div className="flex items-end gap-3">
            <h1
              className="text-4xl md:text-6xl font-black text-ink leading-none"
              style={{ fontFamily: "serif" }}
            >
              NOTES
            </h1>
            <span className="text-pop-2 text-2xl md:text-4xl mb-1">✦</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowForm(!showForm)}
              className="text-xs font-bold uppercase tracking-widest border-2 border-ink px-3 py-2 hover:bg-ink hover:text-on-ink transition-colors"
            >
              {showForm ? "cancel" : "+ add note"}
            </button>
            <a
              href="/home"
              className="text-xs font-bold uppercase tracking-widest border-2 border-ink px-3 py-2 hover:bg-ink hover:text-on-ink transition-colors"
            >
              ← back
            </a>
          </div>
        </div>

        {showForm && (
          <div
            className="relative mb-10 p-6 flex flex-col gap-4"
            style={{
              background: "var(--paper)",
              border: "2px solid var(--ink)",
              boxShadow: "4px 4px 0px var(--drop)",
            }}
          >
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-ink"
              style={{ background: "var(--pin-1)" }}
            />
            <input
              type="text"
              placeholder="from..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-b-2 border-ink outline-none text-sm font-bold uppercase tracking-widest placeholder:text-ink-ghost py-1"
            />
            <textarea
              placeholder="write something..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              className="bg-transparent outline-none text-sm text-ink-soft leading-relaxed resize-none placeholder:text-ink-ghost"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(transparent, transparent 27px, var(--line) 27px, var(--line) 28px)",
              }}
            />
            <button
              className="self-end text-xs font-bold uppercase tracking-widest bg-ink text-on-ink px-4 py-2 hover:bg-pop transition-colors"
              onClick={handleSubmit}
            >
              save note
            </button>
          </div>
        )}

        {notes.length === 0 ? (
          <p className="text-center text-xs font-bold uppercase tracking-widest text-ink-ghost mt-20">
            no notes yet
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {notes.map((note, i) => (
              <div
                key={note.id}
                className="relative p-6 flex flex-col gap-3 group"
                style={{
                  background: noteColors[i % noteColors.length],
                  border: "2px solid var(--ink)",
                  boxShadow: "4px 4px 0px var(--drop)",
                  transform: i % 2 === 0 ? "rotate(-1deg)" : "rotate(1deg)",
                }}
              >
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-ink"
                  style={{ background: pinColors[i % pinColors.length] }}
                />
                <button
                  className="absolute top-2 right-2 bg-ink text-on-ink text-xs font-black px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDelete(note.id)}
                >
                  ✕
                </button>
                <p className="text-xs font-black uppercase tracking-widest text-ink">
                  {note.title}
                </p>
                <p className="text-sm text-ink-soft leading-relaxed">
                  {note.body}
                </p>
                <p className="text-xs text-ink-faint mt-auto">
                  {new Date(note.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
