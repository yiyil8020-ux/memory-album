// 重建地点分组：从 photos 出发，全量重算 locations。
// 每次导入后调用一次（增量重建成本不高，照片量级可控）。

import { db } from "./db";
import { reverseGeocode } from "./geo";
import { clusterByDistance } from "./cluster";
import { computeDayStats } from "./stats";
import type { Location, Photo } from "../types";

const DISTANCE_THRESHOLD = 150; // 米

export async function rebuildLocations(
  onProgress?: (done: number, total: number) => void
): Promise<Location[]> {
  const photos = await db.photos.toArray();

  // 保留旧封面的选择（按 name 匹配，地点重新聚类后尽量沿用）
  const oldLocs = await db.locations.toArray();
  const oldCoverByName = new Map<string, string>();
  for (const l of oldLocs) {
    if (l.coverPhotoId) oldCoverByName.set(l.name, l.coverPhotoId);
  }

  // 1. 有坐标的照片：批量反向地理编码（去重坐标）
  const withGps = photos.filter((p) => p.lat != null && p.lng != null) as (Photo & {
    lat: number;
    lng: number;
  })[];
  const noGps = photos.filter((p) => p.lat == null || p.lng == null);

  // 坐标去重查询，避免同地点多次请求
  const coordKey = (lat: number, lng: number) => `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const uniqueCoords = new Map<string, { lat: number; lng: number }>();
  for (const p of withGps) {
    const k = coordKey(p.lat, p.lng);
    if (!uniqueCoords.has(k)) uniqueCoords.set(k, { lat: p.lat, lng: p.lng });
  }

  let done = 0;
  const geoByName = new Map<string, { name: string; fullName: string }>();
  for (const [, c] of uniqueCoords) {
    const g = await reverseGeocode(c.lat, c.lng);
    geoByName.set(coordKey(c.lat, c.lng), g);
    done++;
    onProgress?.(done, uniqueCoords.size);
  }

  // 2. 按地名分桶
  const buckets = new Map<string, Photo[]>();
  for (const p of withGps) {
    const g = geoByName.get(coordKey(p.lat, p.lng))!;
    if (!buckets.has(g.name)) buckets.set(g.name, []);
    buckets.get(g.name)!.push(p);
  }

  const newLocs: Location[] = [];

  // 3. 同名桶内按距离聚类
  for (const [name, bucket] of buckets) {
    const points = bucket.map((p) => ({ id: p.id, lat: p.lat!, lng: p.lng! }));
    const clusters = clusterByDistance(points, DISTANCE_THRESHOLD);

    for (const cl of clusters) {
      const memberPhotos = bucket.filter((p) => cl.ids.includes(p.id));
      const g = geoByName.get(
        coordKey(memberPhotos[0].lat!, memberPhotos[0].lng!)
      )!;
      const stats = computeDayStats(memberPhotos.map((p) => p.takenAt));

      newLocs.push({
        id: `loc_${cryptoId()}`,
        name,
        fullName: g.fullName,
        centerLat: cl.centerLat,
        centerLng: cl.centerLng,
        photoIds: memberPhotos
          .sort((a, b) => b.takenAt - a.takenAt)
          .map((p) => p.id),
        visitDays: stats.visitDays,
        visitCount: stats.visitCount,
        yearCounts: stats.yearCounts,
        coverPhotoId: oldCoverByName.get(name) ?? memberPhotos[0].id,
        updatedAt: Date.now(),
      });
    }
  }

  // 4. 无 GPS 的照片归入"未知地点"（若有）
  if (noGps.length > 0) {
    const stats = computeDayStats(noGps.map((p) => p.takenAt));
    newLocs.push({
      id: `loc_${cryptoId()}`,
      name: "未知地点",
      fullName: "没有位置信息的照片",
      centerLat: 0,
      centerLng: 0,
      photoIds: noGps.sort((a, b) => b.takenAt - a.takenAt).map((p) => p.id),
      visitDays: stats.visitDays,
      visitCount: stats.visitCount,
      yearCounts: stats.yearCounts,
      coverPhotoId: noGps[0].id,
      updatedAt: Date.now(),
    });
  }

  // 5. 写回：先清空 locations，再批量写；同时把 photos 的 locationId 更新
  await db.transaction("rw", db.locations, db.photos, async () => {
    await db.locations.clear();
    await db.locations.bulkPut(newLocs);

    const updates: { key: string; changes: { locationId: string } }[] = [];
    for (const loc of newLocs) {
      for (const pid of loc.photoIds) {
        updates.push({ key: pid, changes: { locationId: loc.id } });
      }
    }
    await Promise.all(updates.map((u) => db.photos.update(u.key, u.changes)));
  });

  return newLocs;
}

function cryptoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
