import { motion } from "framer-motion";
import { useEffect } from "react";

interface Props {
  message: string;
  onDismiss: () => void;
}

export default function ErrorToast({ message, onDismiss }: Props) {
  // 自动 6 秒消失
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed left-1/2 top-6 z-[70] -translate-x-1/2 rounded-full bg-red-500/95 px-5 py-2.5 text-sm text-white shadow-lg backdrop-blur"
    >
      <span className="mr-3">{message}</span>
      <button
        onClick={onDismiss}
        className="opacity-80 transition hover:opacity-100"
        aria-label="关闭"
      >
        ✕
      </button>
    </motion.div>
  );
}
