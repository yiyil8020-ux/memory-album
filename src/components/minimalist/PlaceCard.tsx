import { motion } from "framer-motion";
import { useMemo } from "react";
import type { Location } from "../../types";
import { usePhotos } from "../../hooks/usePhotos";
import { blobUrl } from "../../lib/blobUrl";
import { thisYear } from "../../lib/stats";

interface Props {
  location: Location;
  index: number;
  span?: 1 | 2; // bento 中的占列数（2 用于"最常去"）
  onOpen: () => void;
}

/**
 * 极简编辑体地点卡片：照片 + 衬线大字地名 + 等宽元数据 + 起眼的次数。
 * - 1px solid border，圆角 12，无倾斜，无阴影（hover 仅极淡阴影位移）
 * - 占 2 列时（span=2）变成横向布局：左大图 + 右文字栏，更像杂志专题
 */
export default function PlaceCard({ location, index, span = 1, onOpen }: Props) {
  const coverId = location.coverPhotoId ?? location.photoIds[0];
  const photos = usePhotos(useMemo(() => (coverId ? [coverId] : []), [coverId]));
  const cover = photos[0];
  const year = thisYear();
  const thisYearCount = location.yearCounts[year] ?? 0;

  // 入场动画：minimalist-ui 规范
  const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];

  if (span === 2) {
    // 横向 bento 大卡：左图右文
    return (
      <motion.button
        onClick={onOpen}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: index * 0.08, ease }}
        whileHover={{ y: -2 }}
        className="group col-span-2 grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-surface text-left shadow-subtle transition-shadow duration-200 hover:shadow-hover focus:outline-none"
      >
        {/* 左：封面 */}
        <div className="relative aspect-[4/3] overflow-hidden bg-canvas">
          {cover ? (
            <img
              src={blobUrl(cover.thumb)}
              alt={location.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          ) : (
            <PlaceholderImage />
          )}
          <PhotoCount n={location.photoIds.length} />
        </div>

        {/* 右：文字栏 */}
        <div className="flex flex-col justify-between p-8">
          <div>
            <div className="eyebrow mb-3">{location.fullName}</div>
            <h3 className="font-serif text-4xl text-ink leading-[1.05] tracking-tightish">
              {location.name}
            </h3>
          </div>

          <Stats visitCount={location.visitCount} thisYearCount={thisYearCount} large />
        </div>
      </motion.button>
    );
  }

  // 普通卡：上图下文
  return (
    <motion.button
      onClick={onOpen}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.08, ease }}
      whileHover={{ y: -2 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface text-left shadow-subtle transition-shadow duration-200 hover:shadow-hover focus:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-canvas">
        {cover ? (
          <img
            src={blobUrl(cover.thumb)}
            alt={location.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        ) : (
          <PlaceholderImage />
        )}
        <PhotoCount n={location.photoIds.length} />
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="eyebrow mb-2 truncate">{location.fullName}</div>
          <h3 className="font-serif text-2xl text-ink leading-[1.1] tracking-tightish truncate">
            {location.name}
          </h3>
        </div>

        <Stats
          visitCount={location.visitCount}
          thisYearCount={thisYearCount}
          large={false}
        />
      </div>
    </motion.button>
  );
}

/** 次数统计：起眼的衬线大数字 + 等宽小字 */
function Stats({
  visitCount,
  thisYearCount,
  large,
}: {
  visitCount: number;
  thisYearCount: number;
  large: boolean;
}) {
  return (
    <div className="mt-5 flex items-baseline gap-6">
      <div>
        <div
          className={`font-serif text-ink leading-none tracking-tighter ${
            large ? "text-6xl" : "text-4xl"
          }`}
        >
          {visitCount}
        </div>
        <div className="eyebrow mt-1.5">visits</div>
      </div>
      {thisYearCount > 0 && (
        <div>
          <div
            className={`font-serif text-ink leading-none tracking-tighter ${
              large ? "text-6xl" : "text-4xl"
            }`}
          >
            {thisYearCount}
          </div>
          <div className="eyebrow mt-1.5">this year</div>
        </div>
      )}
    </div>
  );
}

function PhotoCount({ n }: { n: number }) {
  if (n <= 1) return null;
  return (
    <div className="absolute right-3 top-3 rounded-md bg-surface/90 px-2 py-1 backdrop-blur">
      <span className="eyebrow !text-[10px]">{n} photos</span>
    </div>
  );
}

function PlaceholderImage() {
  return (
    <div className="grid h-full w-full place-items-center text-secondary">
      <svg
        width="36"
        height="36"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </div>
  );
}
