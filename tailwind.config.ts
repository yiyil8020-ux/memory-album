import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FBFBFA",
        surface: "#FFFFFF",
        border: "#EAEAEA",
        ink: "#111111",
        secondary: "#787774",
        // 极淡彩做徽章
        "accent-yellow-bg": "#FBF3DB",
        "accent-yellow-fg": "#956400",
        "accent-blue-bg": "#E1F3FE",
        "accent-blue-fg": "#1F6C9F",
        "accent-red-bg": "#FDEBEC",
        "accent-red-fg": "#9F2F2D",
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
        serif: [
          '"Newsreader"',
          '"Lyon Text"',
          "ui-serif",
          "Georgia",
          "serif",
        ],
        mono: [
          '"Geist Mono"',
          '"SF Mono"',
          '"JetBrains Mono"',
          "ui-monospace",
          "monospace",
        ],
      },
      boxShadow: {
        // 极淡阴影，靠卡片轻盈感
        subtle:
          "0 1px 0 rgba(17,17,17,0.04), 0 2px 8px rgba(17,17,17,0.04)",
        hover:
          "0 1px 0 rgba(17,17,17,0.04), 0 8px 24px rgba(17,17,17,0.06)",
      },
      letterSpacing: {
        tightish: "-0.02em",
        tighter: "-0.04em",
        wider: "0.05em",
      },
    },
  },
  plugins: [],
} satisfies Config;
