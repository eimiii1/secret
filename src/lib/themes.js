// The list of themes, used by both the server and the browser.
// The colors for each one live in src/app/themes.css.
export const THEMES = [
  { id: "classic", name: "Classic", swatch: ["#fff0f5", "#fb7185", "#000000"], floaters: ["🤍", "🩷", "💗"] },
  { id: "lily", name: "Pink Lily", swatch: ["#ffe9ef", "#d6336c", "#5c9a4f"], floaters: ["🌸", "🌷", "🌿"] },
  { id: "kuromi", name: "Kuromi", swatch: ["#1c1426", "#ff5fa8", "#b58cff"], floaters: ["🖤", "💜", "🎀"] },
  { id: "midnight", name: "Midnight Stars", swatch: ["#0f1630", "#f2c96d", "#8f86d6"], floaters: ["⭐", "🌙", "✨"] },
  { id: "matcha", name: "Matcha Date", swatch: ["#f3ecdc", "#557433", "#b9854a"], floaters: ["🍵", "🍃", "🤎"] },
];

export const DEFAULT_THEME = "classic";
export const STORAGE_KEY = "theme";

export const isTheme = (id) => THEMES.some((theme) => theme.id === id);

// Runs before the first paint, so the last theme seen on this device doesn't flash in.
export const themeScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(${JSON.stringify(
  THEMES.map((theme) => theme.id)
)}.includes(t))document.documentElement.dataset.theme=t}catch{}`;
