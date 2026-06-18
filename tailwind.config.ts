import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── 极简编辑体主题色 ──────────────────────────────────────
        canvas: "#FBFBFA",
        surface: "#FFFFFF",
        border: "#EAEAEA",
        ink: "#111111",
        secondary: "#787774",
        "accent-yellow-bg": "#FBF3DB",
        "accent-yellow-fg": "#956400",
        "accent-blue-bg": "#E1F3FE",
        "accent-blue-fg": "#1F6C9F",
        "accent-red-bg": "#FDEBEC",
        "accent-red-fg": "#9F2F2D",

        // ── 拍立得主题色 ──────────────────────────────────────────
        paper: "#f5efe6",
        paperdark: "#e8dfd0",
        "ink-warm": "#3a342c",
        sepia: "#8a7a5e",
        accent: "#c97b4a",
        accentdark: "#a8612f",
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
        // 极简编辑体衬线
        serif: [
          '"Newsreader"',
          '"Lyon Text"',
          "ui-serif",
          "Georgia",
          "serif",
        ],
        // 极简编辑体等宽
        mono: [
          '"Geist Mono"',
          '"SF Mono"',
          '"JetBrains Mono"',
          "ui-monospace",
          "monospace",
        ],
        // 拍立得手写体
        hand: ['"Ma Shan Zheng"', '"Caveat"', "cursive"],
      },
      boxShadow: {
        // 极简极淡阴影
        subtle:
          "0 1px 0 rgba(17,17,17,0.04), 0 2px 8px rgba(17,17,17,0.04)",
        hover:
          "0 1px 0 rgba(17,17,17,0.04), 0 8px 24px rgba(17,17,17,0.06)",
        // 拍立得阴影
        polaroid:
          "0 2px 4px rgba(0,0,0,0.08), 0 8px 20px rgba(58,52,44,0.12), 0 16px 40px rgba(58,52,44,0.08)",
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
