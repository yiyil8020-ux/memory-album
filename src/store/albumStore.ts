import { create } from "zustand";
import type { Location } from "../types";

interface AlbumState {
  // 是否正在处理导入
  importing: boolean;
  // 进度
  progress: { done: number; total: number };
  // 地点列表（从 DB 读出，按 updatedAt 倒序）
  locations: Location[];
  // 当前展开的地点 id
  openLocationId: string | null;
  // 错误信息
  error: string | null;

  setImporting: (v: boolean) => void;
  setProgress: (done: number, total: number) => void;
  setLocations: (locs: Location[]) => void;
  openLocation: (id: string | null) => void;
  setError: (msg: string | null) => void;
}

export const useAlbumStore = create<AlbumState>((set) => ({
  importing: false,
  progress: { done: 0, total: 0 },
  locations: [],
  openLocationId: null,
  error: null,
  setImporting: (v) => set({ importing: v }),
  setProgress: (done, total) => set({ progress: { done, total } }),
  setLocations: (locs) => set({ locations: locs }),
  openLocation: (id) => set({ openLocationId: id }),
  setError: (msg) => set({ error: msg }),
}));
