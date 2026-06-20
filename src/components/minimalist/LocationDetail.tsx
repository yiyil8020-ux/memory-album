import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { Location, Photo } from "../../types";
import { usePhotos } from "../../hooks/usePhotos";
import { groupByMonth, thisYear } from "../../lib/stats";
import { db } from "../../lib/db";
import { blobUrl } from "../../lib/blobUrl";
import PhotoGrid from "./PhotoGrid";
import PhotoLightbox from "../PhotoLightbox";

interface Props {
  location: Location;
  onClose: () => void;
  onCoverChange: (locationId: string, coverPhotoId: string) => void;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * 编辑体地点详情：文档式排版。
 * Hero：封面 + 副标题（等宽）+ 大标题（衬线）+ 段落 + 三栏统计。
 * 时间轴：每月一段 — 等宽月份 + 张数 + 横线 + 照片网格。
 */
export default function LocationDetail({ location, onClose, onCoverChange }: Props) {
  const photos = usePhotos(location.photoIds);
  const year = thisYear();
  const [preview, setPreview] = useState<Photo | null>(null);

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
    <motion.div
      key={`detail-${location.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="mx-auto max-w-5xl px-6 py-16"
    >
      {/* 顶部返回 */}
      <button
        onClick={onClose}
        className="mb-12 inline-flex items-center gap-1.5 text-secondary transition hover:text-ink"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span className="eyebrow">back</span>
      </button>

      {/* Hero */}
      <header className="mb-20">
        {cover && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="mb-12 overflow-hidden rounded-xl border border-border bg-canvas"
            style={{ aspectRatio: "16 / 9" }}
          >
            <img
              src={blobUrl(cover.thumb)}
              alt={location.name}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}

        <div className="eyebrow mb-4">{location.fullName}</div>

        <h2 className="font-serif text-7xl text-ink leading-[0.95] tracking-tighter md:text-8xl">
          {location.name}
        </h2>

        <p className="mt-6 max-w-2xl font-serif text-lg text-secondary leading-relaxed tracking-tightish">
          这里收集了 {location.photoIds.length} 张照片，
          来自 {location.visitCount} 次到访。
        </p>

        {/* 三栏统计 — 起眼的核心 */}
        <div className="mt-14 grid grid-cols-3 gap-6 border-t border-border pt-10">
          <StatColumn
            label="visits"
            value={location.visitCount}
            sub="一共去了"
            highlight
          />
          <StatColumn
            label={`in ${year}`}
            value={thisYearCount}
            sub="今年到访"
            highlight={thisYearCount > 0}
          />
          <StatColumn
            label="photos"
            value={location.photoIds.length}
            sub="张照片"
          />
        </div>
      </header>

      {/* 时间轴 */}
      <div>
        <div className="eyebrow mb-8">timeline</div>

        <div className="space-y-16">
          {months.map((g, i) => (
            <motion.section
              key={g.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06 * i, ease: EASE }}
            >
              {/* 月份头：等宽 + 横线 */}
              <div className="mb-5 flex items-baseline gap-4">
                <span className="font-mono text-sm text-ink tracking-wider">
                  {String(g.year)}.
                  {String(g.month + 1).padStart(2, "0")}
                </span>
                <span className="h-px flex-1 bg-border" aria-hidden />
                <span className="eyebrow">
                  {g.photos.length} {g.photos.length === 1 ? "photo" : "photos"}
                </span>
              </div>

              {/* 照片网格 */}
              <PhotoGrid
                photos={g.photos}
                coverPhotoId={location.coverPhotoId}
                selectable
                onSelectCover={handleSelectCover}
                onPreview={(p) => setPreview(p)}
              />
            </motion.section>
          ))}

          {months.length === 0 && (
            <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
              <div className="eyebrow">no photos</div>
            </div>
          )}
        </div>
      </div>

      {/* 大图预览（Portal 到 body，锁定视口 + 阻止底层滚动） */}
      <PhotoLightbox photo={preview} onClose={() => setPreview(null)} />
    </motion.div>
  );
}

function StatColumn({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: number;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="eyebrow mb-3">{label}</div>
      <div
        className={`font-serif leading-none tracking-tighter ${
          highlight ? "text-7xl text-ink" : "text-7xl text-secondary"
        }`}
      >
        {value}
      </div>
      <div className="mt-3 text-sm text-secondary">{sub}</div>
    </div>
  );
}
