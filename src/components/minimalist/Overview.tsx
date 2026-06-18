import { useMemo } from "react";
import { motion } from "framer-motion";
import type { Location } from "../../types";
import { thisYear } from "../../lib/stats";
import PlaceCard from "./PlaceCard";

interface Props {
  locations: Location[];
  onOpen: (id: string) => void;
  onAdd: () => void;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Overview({ locations, onOpen, onAdd }: Props) {
  const year = thisYear();

  const stats = useMemo(() => {
    let totalTrips = 0;
    let yearTrips = 0;
    for (const l of locations) {
      totalTrips += l.visitCount;
      yearTrips += l.yearCounts[year] ?? 0;
    }
    return { totalTrips, yearTrips, placeCount: locations.length };
  }, [locations, year]);

  // 按 visitCount 倒序排（去得最多的在前）
  const sorted = useMemo(
    () => [...locations].sort((a, b) => b.visitCount - a.visitCount),
    [locations]
  );

  // bento：第一张占 2 列（横向大卡），其余每张占 1 列
  // 网格定义：3 列；第一张 col-span-2 + row-span-1 自然变成大卡

  return (
    <motion.div
      key="overview"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="mx-auto max-w-6xl px-6 py-24"
    >
      {/* 顶部：编辑体标题 + 等宽元数据 + 黑色实心按钮 */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mb-16 flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <div className="eyebrow mb-3">memory · album</div>
          <h1 className="font-serif text-7xl text-ink leading-[0.95] tracking-tighter">
            回忆相册
          </h1>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-secondary">
            <Metric value={stats.placeCount} label="places" />
            <Divider />
            <Metric value={stats.totalTrips} label="visits total" />
            <Divider />
            <Metric value={stats.yearTrips} label={`in ${year}`} />
          </div>
        </div>

        <button
          onClick={onAdd}
          className="rounded-md bg-ink px-5 py-3 text-sm font-medium text-canvas transition hover:bg-ink/85 active:scale-[0.98]"
        >
          + 添加照片
        </button>
      </motion.header>

      {/* 卡片网格 */}
      {sorted.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <div className="eyebrow mb-3">empty state</div>
          <p className="font-serif text-2xl text-ink tracking-tightish">
            还没有可识别位置的照片
          </p>
          <p className="mt-2 text-sm text-secondary">
            点右上角添加照片，会自动按位置和时间整理
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {sorted.map((loc, i) => (
            <PlaceCard
              key={loc.id}
              location={loc}
              index={i}
              span={i === 0 && sorted.length >= 2 ? 2 : 1}
              onOpen={() => onOpen(loc.id)}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-serif text-3xl text-ink leading-none tracking-tighter">
        {value}
      </span>
      <span className="eyebrow">{label}</span>
    </span>
  );
}

function Divider() {
  return <span className="text-border" aria-hidden>·</span>;
}
