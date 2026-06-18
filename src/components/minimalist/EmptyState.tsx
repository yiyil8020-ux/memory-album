import { motion } from "framer-motion";

interface EmptyStateProps {
  onPickFiles: () => void;
  onPickFolder: () => void;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function EmptyState({ onPickFiles, onPickFolder }: EmptyStateProps) {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="eyebrow mb-6">memory · album</div>

        <h1 className="font-serif text-7xl text-ink leading-[0.95] tracking-tighter md:text-8xl">
          回忆相册
        </h1>

        <p className="mx-auto mt-8 max-w-xl font-serif text-xl text-secondary leading-relaxed tracking-tightish">
          把照片导入进来，会按位置和时间自动整理，
          <br className="hidden sm:block" />
          告诉你"一共去过几次某个地方"。
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
        className="mt-14 flex flex-wrap items-center justify-center gap-3"
      >
        <button
          onClick={onPickFiles}
          className="rounded-md bg-ink px-6 py-3 text-sm font-medium text-canvas transition hover:bg-ink/85 active:scale-[0.98]"
        >
          选择照片
        </button>
        <button
          onClick={onPickFolder}
          className="rounded-md border border-border bg-surface px-6 py-3 text-sm font-medium text-ink transition hover:border-ink/30 active:scale-[0.98]"
        >
          选择文件夹
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.32, ease: EASE }}
        className="mt-20 w-full max-w-md"
      >
        <div className="h-px bg-border" aria-hidden />
        <p className="mt-6 font-mono text-[11px] uppercase tracking-wider text-secondary">
          all photos stay on your device · only gps coordinates are sent for place names
        </p>
      </motion.div>
    </div>
  );
}
