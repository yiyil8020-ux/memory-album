import Dexie, { type Table } from "dexie";
import type { Photo, Location } from "../types";

export class AlbumDB extends Dexie {
  photos!: Table<Photo, string>;
  locations!: Table<Location, string>;

  constructor() {
    super("memory-album");
    this.version(1).stores({
      // 索引：locationId 用于按地点查询；takenAt 用于排序
      photos: "id, locationId, takenAt",
      locations: "id, name, updatedAt",
    });
  }
}

export const db = new AlbumDB();

// 清空全部（调试用，挂到 window 上方便手动调用）
if (typeof window !== "undefined") {
  (window as unknown as { __resetAlbum?: () => Promise<void> }).__resetAlbum =
    async () => {
      await db.photos.clear();
      await db.locations.clear();
      location.reload();
    };
}
