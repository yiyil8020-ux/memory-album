import { db } from "./db";
import { parseExif } from "./exif";
import { makeThumbnail } from "./thumbnail";
import { rebuildLocations } from "./rebuild";
import type { Photo, Location } from "../types";

const IMAGE_RE = /\.(jpe?g|png|webp|heic|heif|avif|tiff?)$/i;

export interface IngestResult {
  added: number;
  skipped: number;
  locations: Location[];
}

/**
 * 导入流水线：File[] → 解析 EXIF → 生成缩略图 → 入库 → 重建地点分组。
 * onProgress(done, total) 用于更新 UI 进度条（仅在解析阶段）。
 */
export async function ingestFiles(
  files: File[],
  onProgress?: (done: number, total: number) => void
): Promise<IngestResult> {
  const images = files.filter(
    (f) => f.type.startsWith("image/") || IMAGE_RE.test(f.name)
  );
  const total = images.length;
  let done = 0;
  let added = 0;
  let skipped = 0;

  // 重复检测：同 name+size+lastModified 视为同一张照片
  const existingFingerprints = new Set<string>();
  const allPhotos = await db.photos.toArray();
  for (const p of allPhotos) {
    existingFingerprints.add(`${p.name}|${p.blob.size}|${(p.blob as File).lastModified ?? 0}`);
  }

  // 串行处理，避免大量图片同时解析撑爆内存；exifr 很快，串行也够
  for (const file of images) {
    const fp = `${file.name}|${file.size}|${file.lastModified}`;
    if (existingFingerprints.has(fp)) {
      skipped++;
      done++;
      onProgress?.(done, total);
      continue;
    }
    existingFingerprints.add(fp);

    try {
      const [{ takenAt, lat, lng }, { thumb, width, height }] =
        await Promise.all([parseExif(file), makeThumbnail(file)]);

      const photo: Photo = {
        id: cryptoId(),
        name: file.name,
        blob: file,
        thumb: thumb ?? file,
        width,
        height,
        takenAt,
        ...(lat !== undefined && lng !== undefined ? { lat, lng } : {}),
        createdAt: Date.now(),
      };
      await db.photos.add(photo);
      added++;
    } catch (e) {
      console.warn("跳过文件", file.name, e);
      skipped++;
    }
    done++;
    onProgress?.(done, total);
  }

  // 导入完成后，全量重建地点分组（地理编码 + 聚类 + 统计）
  const locations = await rebuildLocations();

  return { added, skipped, locations };
}

function cryptoId(): string {
  // 优先用原生 crypto.randomUUID
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
