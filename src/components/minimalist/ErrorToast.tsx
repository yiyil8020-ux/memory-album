import { motion } from "framer-motion";
import { useEffect } from "react";

interface Props {
  message: string;
  onDismiss: () => void;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ErrorToast({ message, onDismiss }: Props) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="fixed left-1/2 top-6 z-[70] -translate-x-1/2 rounded-md border px-4 py-2.5 text-sm shadow-subtle"
      style={{
        background: "#FDEBEC",
        borderColor: "rgba(159, 47, 45, 0.18)",
        color: "#9F2F2D",
      }}
    >
      <span className="mr-3">{message}</span>
      <button
        onClick={onDismiss}
        className="opacity-70 transition hover:opacity-100"
        aria-label="关闭"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="inline">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}
