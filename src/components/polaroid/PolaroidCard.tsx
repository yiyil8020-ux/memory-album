import { motion } from "framer-motion";
import { useMemo } from "react";
import type { Location } from "../../types";
import { usePhotos } from "../../hooks/usePhotos";
import { blobUrl } from "../../lib/blobUrl";
import { thisYear } from "../../lib/stats";

interface Props {
  location: Location;
  index: number;
  /** 是否处于展开状态：true 时整个卡片（除共享 layoutId 的照片外）淡出 */
  expanded?: boolean;
  onOpen: () => void;
}

// 确定性的随机角度（按 index 稳定，避免刷新后跳动）
function tilt(seed: number, base = 6): number {
  const x = Math.sin(seed * 99.13) * 43758.5453;
  return ((x - Math.floor(x)) * 2 - 1) * base;
}

export default function PolaroidCard({ location, index, expanded = false, onOpen }: Props) {
  // 取封面 + 最多 3 张叠放示意照片
  const stackIds = useMemo(() => {
    const cover = location.coverPhotoId
      ? [location.coverPhotoId]
      : location.photoIds.slice(0, 1);
    const rest = location.photoIds.filter((id) => !cover.includes(id)).slice(0, 3);
    return [...cover, ...rest];
  }, [location.photoIds, location.coverPhotoId]);

  const photos = usePhotos(stackIds);
  const year = thisYear();
  const thisYearCount = location.yearCounts[year] ?? 0;

  // 照片加载完才显示封面，避免闪烁
  const coverPhoto = photos[0];

  return (
    <motion.button
      onClick={onOpen}
      className="group relative block cursor-pointer focus:outline-none"
      initial={{ opacity: 0, y: 20, rotate: tilt(index) }}
      animate={{
        opacity: expanded ? 0 : 1,
        y: 0,
        rotate: tilt(index),
      }}
      whileHover={expanded ? undefined : { y: -6, rotate: 0, scale: 1.03, zIndex: 20 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      style={{ width: 220, pointerEvents: expanded ? "none" : "auto" }}
    >
      <div className="polaroid relative">
        {/* 叠放的照片（封面之下错位） */}
        {photos.slice(1).map((p, i) => (
          <motion.div
            key={p.id}
            layoutId={`photo-${p.id}`}
            className="absolute left-1/2 top-3 z-0 h-[200px] w-[196px] overflow-hidden rounded-sm bg-paperdark stack-shadow"
            style={{
              transform: `translateX(-50%) translate(${tilt(index + i + 1, 3)}px, ${
                (i + 1) * 6
              }px) rotate(${tilt(index + i + 1, 4)}deg)`,
            }}
          >
            <img
              src={blobUrl(p.thumb)}
              alt=""
              className="h-full w-full object-cover opacity-60"
            />
          </motion.div>
        ))}

        {/* 封面 */}
        <div className="relative z-10 h-[200px] w-full overflow-hidden rounded-sm bg-paperdark">
          {coverPhoto ? (
            <motion.img
              layoutId={`photo-${coverPhoto.id}`}
              src={blobUrl(coverPhoto.thumb)}
              alt={location.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sepia/40">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>
          )}
          {/* 照片数量角标 */}
          {location.photoIds.length > 1 && (
            <div className="absolute right-2 top-2 rounded-full bg-ink-warm/70 px-2 py-0.5 text-xs font-medium text-paper backdrop-blur">
              {location.photoIds.length}
            </div>
          )}
        </div>

        {/* 底部手写区 */}
        <div className="absolute bottom-0 left-0 right-0 flex h-[48px] flex-col items-center justify-center px-2 text-center">
          <span className="font-hand text-xl leading-tight text-ink-warm truncate max-w-full">
            {location.name}
          </span>
          <span className="text-[11px] text-sepia leading-tight">
            共 {location.visitCount} 次
            {thisYearCount > 0 && ` · 今年 ${thisYearCount} 次`}
          </span>
        </div>
      </div>

      {/* hover 提示 */}
      <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 -translate-y-full rounded-full bg-ink-warm/80 px-3 py-1 text-xs text-paper opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        点击展开
      </div>
    </motion.button>
  );
}
