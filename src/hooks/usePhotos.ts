import { useEffect, useState } from "react";
import { db } from "../lib/db";
import type { Photo } from "../types";

/** 按 id 批量取照片；返回后按入参顺序排列 */
export function usePhotos(ids: string[]): Photo[] {
  const [photos, setPhotos] = useState<Photo[]>([]);
  useEffect(() => {
    let cancelled = false;
    if (ids.length === 0) {
      setPhotos([]);
      return;
    }
    (async () => {
      const got = await db.photos.bulkGet(ids);
      if (cancelled) return;
      // 保持入参顺序，过滤掉 undefined
      setPhotos(got.filter((p): p is Photo => !!p));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);
  return photos;
}
