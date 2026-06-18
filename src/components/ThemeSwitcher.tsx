import { motion } from "framer-motion";
import { useThemeStore } from "../store/themeStore";

/**
 * 主题切换器：固定在右上角。
 * 自适应当前主题的质感 —— 极简下是 1px 边框矩形 + 等宽小字，
 * 拍立得下是圆胶囊 + 手写体。点击切到另一主题。
 */
export default function ThemeSwitcher() {
  const { theme, toggle } = useThemeStore();

  if (theme === "minimalist") {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="fixed right-6 top-6 z-40"
      >
        <button
          onClick={toggle}
          className="group flex items-center gap-2 rounded-md border border-border bg-surface/90 px-3 py-2 backdrop-blur transition hover:border-ink/30"
          aria-label="切换主题"
        >
          {/* 当前态 indicator + 切换提示 */}
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full bg-ink"
              aria-hidden
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink">
              minimalist
            </span>
          </span>
          <span className="font-mono text-[10px] text-secondary">
            ↔
          </span>
          <span className="flex items-center gap-1.5 opacity-50 transition group-hover:opacity-90">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: "#c97b4a" }}
              aria-hidden
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-secondary">
              polaroid
            </span>
          </span>
        </button>
      </motion.div>
    );
  }

  // polaroid 主题
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.2 }}
      className="fixed right-6 top-6 z-40"
    >
      <button
        onClick={toggle}
        className="group flex items-center gap-2 rounded-full border border-sepia/30 bg-white/80 px-4 py-2 shadow-md backdrop-blur transition hover:bg-white hover:shadow-lg active:scale-95"
        aria-label="切换主题"
      >
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ background: "#c97b4a" }}
          aria-hidden
        />
        <span className="font-hand text-base text-ink-warm">拍立得</span>
        <span className="text-sepia text-xs">→ 极简</span>
      </button>
    </motion.div>
  );
}
