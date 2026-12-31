// ---- Settings ------------------------------------------------------------

// The day of every month when the monthsary opens.
export const MONTHSARY_DAY = 18;

// The day you got together, like "2025-03-18". Fill this in to add the
// "months together" slide. While it's null that slide is skipped.
export const TOGETHER_SINCE = null;

// Letters signed with this name are hers, so they aren't given back to her.
const HER_NAME = "sofia";

// ---- Building the slides -------------------------------------------------

async function load(url, key) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) return [];
    return (await res.json())[key] ?? [];
  } catch {
    // A slide with nothing to show is skipped, so one failure is fine.
    return [];
  }
}

// Shuffles the same way all month, then differently the next month.
function shuffleForMonth(items, today) {
  let seed = today.getFullYear() * 12 + today.getMonth() + 1;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 5; i++) random();
  return items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

function timeTogether(today) {
  if (!TOGETHER_SINCE) return null;
  const [year, month, day] = TOGETHER_SINCE.split("-").map(Number);
  let months = (today.getFullYear() - year) * 12 + today.getMonth() + 1 - month;
  if (today.getDate() < day) months -= 1;
  const days = Math.round(
    (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(year, month - 1, day)) / 86400000
  );
  return months > 0 ? { months, days } : null;
}

function photosByMonth(photos) {
  const months = new Map();
  for (const photo of photos) {
    const date = new Date(photo.created_at);
    const key = date.getFullYear() * 12 + date.getMonth();
    const month = months.get(key) ?? { key, date, count: 0 };
    month.count += 1;
    months.set(key, month);
  }
  return [...months.values()].sort((a, b) => a.key - b.key).slice(-6);
}

export function trackId(url) {
  return url?.split("/track/")[1]?.split(/[?/]/)[0] || null;
}

// A letter written to her since the last monthsary is this month's letter. If
// there isn't one, bring back an older long one.
function pickLetter(allLetters, today) {
  const letters = allLetters.filter((letter) => letter.sender_name?.trim().toLowerCase() !== HER_NAME);
  const lastMonthsary = new Date(today.getFullYear(), today.getMonth() - 1, MONTHSARY_DAY + 1);
  const fresh = letters.find((letter) => new Date(letter.created_at) >= lastMonthsary);
  if (fresh) return { letter: fresh, isNew: true };
  const older = letters.filter((letter) => letter.body?.length > 100);
  return { letter: shuffleForMonth(older, today)[0], isNew: false };
}

// `seconds` is how long a slide stays before moving on by itself. Slides
// without it wait for a tap.
export async function buildSlides(today = new Date()) {
  const [photos, notes, letters] = await Promise.all([
    load("/api/gallery", "photos"),
    load("/api/notes", "notes"),
    load("/api/letters", "letters"),
  ]);
  const slides = [];

  const together = timeTogether(today);
  if (together) slides.push({ type: "together", seconds: 7, ...together });

  const totals = [
    { count: photos.length, one: "photo", many: "photos" },
    { count: notes.length, one: "note", many: "notes" },
    { count: letters.length, one: "letter", many: "letters" },
  ].filter((total) => total.count > 0);
  if (totals.length > 0) slides.push({ type: "totals", seconds: 7, totals });

  const memories = shuffleForMonth(photos, today).slice(0, 6);
  if (memories.length > 0) slides.push({ type: "memories", seconds: 10, photos: memories });

  const months = photosByMonth(photos);
  if (months.length > 1) slides.push({ type: "biggest", seconds: 8, months });

  const shortNotes = notes.filter((note) => note.body?.trim().length >= 20 && note.body.length <= 220);
  const note = shuffleForMonth(shortNotes, today)[0];
  if (note) slides.push({ type: "note", seconds: 11, note });

  const song = shuffleForMonth(letters.filter((letter) => trackId(letter.song_url)), today)[0];
  if (song) slides.push({ type: "song", track: trackId(song.song_url) });

  const { letter, isNew } = pickLetter(letters, today);
  if (letter) slides.push({ type: "letter", letter, isNew });

  // Start loading the photos while the flowers are still blooming.
  memories.forEach((photo) => {
    new Image().src = photo.url;
  });
  return slides;
}
