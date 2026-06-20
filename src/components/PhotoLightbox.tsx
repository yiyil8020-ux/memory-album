import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { Photo } from "../types";
import { blobUrl } from "../lib/blobUrl";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface Props {
  photo: Photo | null;
  onClose: () => void;
}

/**
 * 大图灯箱：用 Portal 渲染到 document.body，确保 fixed 相对视口
 * （不受 LocationDetail 根节点 framer-motion transform 影响）。
 * 打开时锁定 body 滚动，支持 ESC / 点击空白 / 关闭按钮关闭。
 * 两个主题共用。
 */
export default function PhotoLightbox({ photo, onClose }: Props) {
  // 锁定底层滚动 + ESC 关闭
  useEffect(() => {
    if (!photo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [photo, onClose]);

  return createPortal(
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <motion.img
            key={photo.id}
            src={blobUrl(photo.blob)}
            alt={photo.name}
            className="max-h-full max-w-full rounded-md"
            initial={{ scale: 0.96 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute right-6 top-6 grid h-9 w-9 place-items-center rounded-md border border-white/20 text-white/90 backdrop-blur transition hover:bg-white/10"
            aria-label="关闭"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
