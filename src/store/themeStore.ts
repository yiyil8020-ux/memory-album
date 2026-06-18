import { create } from "zustand";

export type ThemeName = "minimalist" | "polaroid";

const STORAGE_KEY = "memory-album:theme";

function readInitial(): ThemeName {
  if (typeof window === "undefined") return "minimalist";
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === "polaroid" || v === "minimalist" ? v : "minimalist";
}

interface ThemeState {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: readInitial(),
  setTheme: (t) => {
    set({ theme: t });
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, t);
      document.body.dataset.theme = t;
    }
  },
  toggle: () => {
    const next = get().theme === "minimalist" ? "polaroid" : "minimalist";
    get().setTheme(next);
  },
}));

/** 在应用挂载时调用一次，把当前主题写到 body[data-theme] */
export function applyThemeToBody() {
  if (typeof window === "undefined") return;
  document.body.dataset.theme = useThemeStore.getState().theme;
}
