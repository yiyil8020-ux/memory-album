import { motion } from "framer-motion";
import type { Photo } from "../../types";
import { blobUrl } from "../../lib/blobUrl";

interface Props {
  photos: Photo[];
  coverPhotoId?: string;
  selectable?: boolean;
  onSelectCover?: (id: string) => void;
  onPreview?: (photo: Photo) => void;
}

/** 照片网格。可点选封面 / 可点开大图预览。
 *  每张 img 带 layoutId，与总览墙的拍立得卡片共享位置过渡（"扑克牌展开"）。 */
export default function PhotoGrid({
  photos,
  coverPhotoId,
  selectable = false,
  onSelectCover,
  onPreview,
}: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
      {photos.map((p) => {
        const isCover = p.id === coverPhotoId;
        return (
          <div
            key={p.id}
            className="group relative aspect-square overflow-hidden rounded-md bg-paperdark"
          >
            <motion.img
              layoutId={`photo-${p.id}`}
              src={blobUrl(p.thumb)}
              alt={p.name}
              className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
              onClick={() => onPreview?.(p)}
              loading="lazy"
            />

            {/* 封面标记 */}
            {isCover && (
              <div className="absolute left-1.5 top-1.5 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-white shadow">
                封面
              </div>
            )}

            {/* 设为封面按钮 */}
            {selectable && !isCover && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCover?.(p.id);
                }}
                className="absolute inset-x-1.5 bottom-1.5 translate-y-full rounded-md bg-white/90 py-1 text-[11px] font-medium text-ink-warm opacity-0 shadow transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
              >
                设为封面
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
