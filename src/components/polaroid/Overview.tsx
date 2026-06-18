import { useMemo } from "react";
import { motion } from "framer-motion";
import type { Location } from "../../types";
import { thisYear } from "../../lib/stats";
import PolaroidCard from "./PolaroidCard";

interface Props {
  locations: Location[];
  /** 当前展开的地点 id；非空时本视图处于"展开态"，header 与非选中卡片淡出 */
  expandedLocationId?: string | null;
  onOpen: (id: string) => void;
  onAdd: () => void;
}

export default function Overview({ locations, expandedLocationId = null, onOpen, onAdd }: Props) {
  const year = thisYear();
  const expanded = expandedLocationId != null;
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
      className="mx-auto max-w-6xl px-6 py-10"
    >
      {/* 顶部 —— 展开态时整体淡出，让位给详情 */}
      <motion.header
        animate={{ opacity: expanded ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        style={{ pointerEvents: expanded ? "none" : "auto" }}
        className="mb-10 flex flex-wrap items-end justify-between gap-4"
      >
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
      </motion.header>

      {/* 拍立得墙 */}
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
          {locations.map((loc, i) => {
            const isExpanded = expandedLocationId === loc.id;
            return (
              <motion.div
                key={loc.id}
                // 非选中且处于展开态时淡出；选中卡片自身也淡出（让照片飞走）
                animate={{
                  opacity: expanded ? 0 : 1,
                }}
                transition={{ duration: 0.25 }}
                style={{
                  marginTop: i % 3 === 1 ? 24 : 0,
                  pointerEvents: expanded ? "none" : "auto",
                }}
              >
                <PolaroidCard
                  location={loc}
                  index={i}
                  expanded={isExpanded}
                  onOpen={() => onOpen(loc.id)}
                />
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
