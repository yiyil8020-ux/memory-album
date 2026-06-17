// 统计：按天去重、年统计、按时间分组

export interface DayStats {
  visitDays: number[]; // 当地 00:00 时间戳（ms），去重升序
  visitCount: number;
  yearCounts: Record<number, number>;
}

/** 把照片时间戳数组 → 按天去重的统计 */
export function computeDayStats(takenAts: number[]): DayStats {
  const daySet = new Set<number>();
  const yearCounts: Record<number, number> = {};

  // 用"年-月-日"作为去重键，避免时区把同一天切成两天
  const dayKey = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  };

  const seenDayKey = new Set<string>();
  for (const ts of takenAts) {
    if (!Number.isFinite(ts)) continue;
    const k = dayKey(ts);
    if (seenDayKey.has(k)) continue;
    seenDayKey.add(k);

    const d = new Date(ts);
    const dayTs = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate()
    ).getTime();
    daySet.add(dayTs);

    const y = d.getFullYear();
    yearCounts[y] = (yearCounts[y] ?? 0) + 1;
  }

  const visitDays = Array.from(daySet).sort((a, b) => a - b);
  return { visitDays, visitCount: visitDays.length, yearCounts };
}

export interface TimeGroup {
  key: string; // "2024-05"
  year: number;
  month: number; // 0-11
  label: string; // "2024年5月"
  photoIds: string[];
}

/** 按年-月分组（用于详情视图） */
export function groupByMonth<T extends { id: string; takenAt: number }>(
  items: T[]
): TimeGroup[] {
  const map = new Map<string, TimeGroup>();
  for (const it of items) {
    const d = new Date(it.takenAt);
    const y = d.getFullYear();
    const m = d.getMonth();
    const key = `${y}-${m}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        year: y,
        month: m,
        label: `${y}年${m + 1}月`,
        photoIds: [],
      });
    }
    map.get(key)!.photoIds.push(it.id);
  }
  // 时间倒序（最新的月在前）
  return Array.from(map.values()).sort(
    (a, b) => b.year - a.year || b.month - a.month
  );
}

export function thisYear(): number {
  return new Date().getFullYear();
}
