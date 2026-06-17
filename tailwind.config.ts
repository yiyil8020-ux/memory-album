import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f5efe6",
        paperdark: "#e8dfd0",
        ink: "#3a342c",
        sepia: "#8a7a5e",
        accent: "#c97b4a",
        accentdark: "#a8612f",
      },
      fontFamily: {
        hand: ['"Ma Shan Zheng"', '"Caveat"', "cursive"],
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        polaroid:
          "0 2px 4px rgba(0,0,0,0.08), 0 8px 20px rgba(58,52,44,0.12), 0 16px 40px rgba(58,52,44,0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
