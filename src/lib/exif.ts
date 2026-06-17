import exifr from "exifr";

export interface ExifMeta {
  takenAt: number; // ms 时间戳
  lat?: number;
  lng?: number;
}

/**
 * 解析单张照片的 EXIF：拍摄时间 + GPS。
 * - 时间优先 DateTimeOriginal（CreateDate / ModifyDate / 原始 36867 标签兜底）。
 * - GPS 直接读 exifr 默认输出的 latitude/longitude（已自动 DMS→十进制）。
 * - 全部失败则回退到文件 mtime。
 */
export async function parseExif(file: File): Promise<ExifMeta> {
  const fallback: ExifMeta = { takenAt: file.lastModified || Date.now() };
  try {
    // 默认配置：读 IFD0+EXIF+GPS 的常用 tags，性能足够
    const m = (await exifr.parse(file)) as Record<string, unknown> | undefined;
    if (!m) return fallback;

    const takenAt = pickDate(m) ?? fallback.takenAt;

    let lat: number | undefined;
    let lng: number | undefined;
    if (typeof m.latitude === "number" && typeof m.longitude === "number") {
      lat = m.latitude;
      lng = m.longitude;
    }

    return {
      takenAt,
      ...(lat !== undefined && lng !== undefined ? { lat, lng } : {}),
    };
  } catch {
    return fallback;
  }
}

/** 从 exifr 输出里挑最合适的拍摄时间 */
function pickDate(m: Record<string, unknown>): number | undefined {
  const candidates: unknown[] = [
    m.DateTimeOriginal,
    m.CreateDate,
    m["36867"], // EXIF DateTimeOriginal raw tag id（写在 IFD0 时）
    m["36868"], // EXIF DateTimeDigitized raw tag id
    m.ModifyDate, // 兜底
    m.DateTime,
  ];
  for (const c of candidates) {
    if (c instanceof Date && !Number.isNaN(c.getTime())) return c.getTime();
    if (typeof c === "string") {
      // EXIF 日期格式 "2024:05:01 14:30:00" → 转 ISO
      const ts = parseExifDateString(c);
      if (ts !== undefined) return ts;
    }
    if (typeof c === "number") return c;
  }
  return undefined;
}

/** "2024:05:01 14:30:00" → 当地时间戳 */
function parseExifDateString(s: string): number | undefined {
  const m = s.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!m) return undefined;
  const [, y, mo, d, h, mi, se] = m;
  const t = new Date(+y, +mo - 1, +d, +h, +mi, +se).getTime();
  return Number.isFinite(t) ? t : undefined;
}
