import { useMemo } from "react";
import { motion } from "framer-motion";
import type { Location } from "../../types";
import { thisYear } from "../../lib/stats";
import PolaroidCard from "./PolaroidCard";

interface Props {
  locations: Location[];
  onOpen: (id: string) => void;
  onAdd: () => void;
}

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

  return (
    <motion.div
      key="overview"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-6xl px-6 py-10"
    >
      {/* 顶部 */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-hand text-6xl text-ink-warm leading-none">回忆相册</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sepia">
            <span className="text-base">
              <b className="text-accent text-xl">{stats.placeCount}</b> 个地点
            </span>
            <span className="text-base">
              一共去过 <b className="text-accent text-xl">{stats.totalTrips}</b> 次
            </span>
            <span className="text-base">
              今年 <b className="text-accent text-xl">{stats.yearTrips}</b> 次
            </span>
          </div>
        </div>
        <button
          onClick={onAdd}
          className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-accent/30 transition hover:bg-accentdark active:scale-95"
        >
          + 添加照片
        </button>
      </header>

      {/* 拍立得墙：散落网格。每张错落、有呼吸感 */}
      {locations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sepia/30 bg-white/40 p-16 text-center text-sepia">
          <p className="font-hand text-3xl mb-2">还没有地点</p>
          <p className="text-sm">照片里没有可识别的位置信息，或还没添加照片</p>
        </div>
      ) : (
        <motion.div
          layout
          className="flex flex-wrap items-start justify-center gap-x-6 gap-y-12 pt-4"
        >
          {locations.map((loc, i) => (
            <div
              key={loc.id}
              // 偶数行轻微下沉，制造散落感
              style={{ marginTop: i % 3 === 1 ? 24 : 0 }}
            >
              <PolaroidCard location={loc} index={i} onOpen={() => onOpen(loc.id)} />
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
