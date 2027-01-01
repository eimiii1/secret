"use client";
import { useTheme } from "@/lib/theme";

const PETAL = "M12 1C19 7 20 16 12 23 4 16 5 7 12 1Z";
const HEART = "M12 21C4 15 2 11 2 7.5 2 2.5 9 1.5 12 6.5 15 1.5 22 2.5 22 7.5 22 11 20 15 12 21Z";
const SKULL =
  "M12 2C6 2 3 6 3 11c0 3 1.5 5 4 6v4h10v-4c2.5-1 4-3 4-6 0-5-3-9-9-9ZM8.5 9a2 2.3 0 1 0 0 4.6 2 2.3 0 0 0 0-4.6ZM15.5 9a2 2.3 0 1 0 0 4.6 2 2.3 0 0 0 0-4.6Z";
const STAR = "M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z";
const LEAF = "M3 21C2 9 9 2 21 3 22 15 15 22 3 21Z";

const DECOR = {
  lily: { motion: "fall", count: 14, shapes: [PETAL], colors: ["#f48fb1", "#f9b8cc", "#e8618f"] },
  kuromi: { motion: "fall", count: 12, shapes: [HEART, SKULL], colors: ["#ff5fa8", "#b58cff", "#f3e8ff"] },
  midnight: { motion: "twinkle", count: 26, shapes: [STAR], colors: ["#f2c96d", "#fff6dc", "#b9b0f5"] },
  matcha: { motion: "fall", count: 12, shapes: [LEAF], colors: ["#7a9c50", "#a8c080", "#b9854a"] },
};

// Scattered but the same every time, so rendering stays predictable.
const spread = (i, step) => (i * step) % 1;

export default function ThemeDecor() {
  const { id } = useTheme();
  const decor = DECOR[id];
  if (!decor) return null;
  const falling = decor.motion === "fall";

  return (
    <div key={id} aria-hidden="true" className={"decor decor-" + decor.motion}>
      {Array.from({ length: decor.count }, (_, i) => {
        const size = (falling ? 12 : 7) + spread(i, 0.37) * 10;
        const duration = (falling ? 13 : 3) + spread(i, 0.53) * (falling ? 10 : 4);
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill={decor.colors[i % decor.colors.length]}
            fillRule="evenodd"
            style={{
              left: spread(i, 0.618) * 98 + "%",
              top: falling ? undefined : spread(i, 0.271) * 96 + "%",
              animationDuration: duration + "s",
              // Negative, so they're already spread out when the theme starts.
              animationDelay: -spread(i, 0.79) * duration + "s",
            }}
          >
            <path d={decor.shapes[i % decor.shapes.length]} />
          </svg>
        );
      })}
    </div>
  );
}
