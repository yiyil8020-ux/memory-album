// 聚类：把带坐标的照片归并到"同一地点"。
// 策略：先按地名（reverse geocode 的短名）分桶；
//       同名桶内再用 haversine 距离，阈值内（默认 150m）合并成一组。

const EARTH_R = 6371000; // 米

export function haversine(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.sqrt(h));
}

export interface PointLike {
  id: string;
  lat: number;
  lng: number;
}

export interface ClusterLike extends PointLike {
  ids: string[];
  centerLat: number;
  centerLng: number;
}

/**
 * 单链接式聚类：按"任意两成员距离 ≤ threshold 即同组"归并。
 * 用贪心连通分量实现，O(n²) 但照片组规模小，可接受。
 */
export function clusterByDistance<T extends PointLike>(
  points: T[],
  threshold: number
): { ids: string[]; centerLat: number; centerLng: number }[] {
  const n = points.length;
  if (n === 0) return [];
  const parent = points.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a: number, b: number) => {
    parent[find(a)] = find(b);
  };

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (
        haversine(
          points[i].lat,
          points[i].lng,
          points[j].lat,
          points[j].lng
        ) <= threshold
      ) {
        union(i, j);
      }
    }
  }

  // 汇总每个分量
  const groups = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(i);
  }

  return Array.from(groups.values()).map((idxs) => {
    let sumLat = 0;
    let sumLng = 0;
    const ids: string[] = [];
    for (const i of idxs) {
      sumLat += points[i].lat;
      sumLng += points[i].lng;
      ids.push(points[i].id);
    }
    return {
      ids,
      centerLat: sumLat / idxs.length,
      centerLng: sumLng / idxs.length,
    };
  });
}
