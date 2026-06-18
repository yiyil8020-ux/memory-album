import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Location, Photo } from "../../types";
import { usePhotos } from "../../hooks/usePhotos";
import { groupByMonth, thisYear } from "../../lib/stats";
import { db } from "../../lib/db";
import { blobUrl } from "../../lib/blobUrl";
import PhotoGrid from "./PhotoGrid";

interface Props {
  location: Location;
  onClose: () => void;
  onCoverChange: (locationId: string, coverPhotoId: string) => void;
}

/**
 * 地点详情：内嵌渲染。不自带入场动画 ——
 * 照片通过共享 layoutId 从总览墙的拍立得卡片"扑克牌展开"过来。
 * 其它文字（标题/统计/时间轴）用极轻淡入跟随。
 */
export default function LocationDetail({ location, onClose, onCoverChange }: Props) {
  const photos = usePhotos(location.photoIds);
  const year = thisYear();
  const [preview, setPreview] = useState<Photo | null>(null);

  // 按月分组（倒序），并把 photoIds 解析成 Photo 实例
  const months = useMemo(() => {
    return groupByMonth(photos).map((g) => ({
      ...g,
      photos: g.photoIds
        .map((id) => photos.find((p) => p.id === id))
        .filter((p): p is Photo => !!p),
    }));
  }, [photos]);

  const cover = photos.find((p) => p.id === location.coverPhotoId) ?? photos[0];
  const thisYearCount = location.yearCounts[year] ?? 0;

  const handleSelectCover = async (photoId: string) => {
    onCoverChange(location.id, photoId);
    await db.locations.update(location.id, {
      coverPhotoId: photoId,
      updatedAt: Date.now(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {/* 顶部返回 */}
      <motion.button
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.3 }}
        className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-sm text-ink-warm shadow-sm backdrop-blur transition hover:bg-white/90 active:scale-95"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m15 18-6-6 6-6" />
        </svg>
        返回相册
      </motion.button>

      {/* 一体化头部：封面 + 标题 + 统计。封面 img 带 layoutId，会从卡片飞过来 */}
      <header className="mb-12 flex flex-col items-center text-center">
        {cover && (
          <div
            className="polaroid relative mb-7"
            style={{ width: 260, transform: "rotate(-2deg)" }}
          >
            {/* 注意：head 里的封面不参与 layout 过渡（避免从卡片位置飞到中央造成视觉混乱）。
                让网格里的同张照片做 layout 即可。这里普通渲染。 */}
            <div className="h-[240px] w-full overflow-hidden rounded-sm bg-paperdark">
              <img
                src={blobUrl(cover.thumb)}
                alt={location.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-0 left-0 right-0 flex h-[48px] items-center justify-center px-2">
              <span className="font-hand text-2xl text-ink-warm">{location.name}</span>
            </div>
          </div>
        )}

        <motion.h2
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
          className="font-hand text-5xl text-ink-warm leading-tight"
        >
          {location.name}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.35 }}
          className="mt-1 text-sm text-sepia"
        >
          {location.fullName}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.35 }}
          className="mt-5 flex flex-wrap items-baseline justify-center gap-x-7 gap-y-1 text-ink-warm"
        >
          <span className="text-base">
            一共去了 <b className="text-accent text-3xl font-medium">{location.visitCount}</b> 次
          </span>
          {thisYearCount > 0 && (
            <span className="text-base">
              今年 <b className="text-accent text-3xl font-medium">{thisYearCount}</b> 次
            </span>
          )}
          <span className="text-sm text-sepia">{location.photoIds.length} 张照片</span>
        </motion.div>
      </header>

      {/* 竖向时间轴 */}
      <div className="relative">
        {/* 贯穿左侧的细线 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="pointer-events-none absolute left-[5px] top-3 bottom-3 w-px bg-gradient-to-b from-sepia/10 via-sepia/30 to-sepia/10"
          aria-hidden
        />

        <div className="space-y-12">
          {months.map((g) => (
            <section key={g.key} className="relative pl-8">
              {/* 时间节点 */}
              <span
                className="absolute left-0 top-[7px] h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-paper"
                aria-hidden
              />

              {/* 时间标签（占小比例） */}
              <div className="mb-3 flex items-baseline gap-2">
                <h3 className="font-hand text-xl text-ink-warm leading-none">{g.label}</h3>
                <span className="text-xs text-sepia/70">· {g.photos.length} 张</span>
              </div>

              {/* 照片网格（占大头）—— 照片通过 layoutId 从卡片飞过来 */}
              <PhotoGrid
                photos={g.photos}
                coverPhotoId={location.coverPhotoId}
                selectable
                onSelectCover={handleSelectCover}
                onPreview={(p) => setPreview(p)}
              />
            </section>
          ))}
          {months.length === 0 && (
            <div className="rounded-xl bg-white/50 px-4 py-8 text-center text-sepia">
              暂无照片
            </div>
          )}
        </div>
      </div>

      {/* 大图预览 */}
      <AnimatePresence>
        {preview && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-warm/85 p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
          >
            <motion.img
              key={preview.id}
              src={blobUrl(preview.blob)}
              alt={preview.name}
              className="max-h-full max-w-full rounded-lg shadow-2xl"
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setPreview(null);
              }}
              className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
              aria-label="关闭"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
