// 全局数据模型

export interface Photo {
  id: string;
  name: string; // 原始文件名
  blob: Blob; // 原图
  thumb: Blob; // 缩略图（canvas 生成）
  width: number;
  height: number;
  takenAt: number; // 拍摄时间戳（ms），缺省用文件 mtime
  lat?: number;
  lng?: number;
  locationId?: string; // 聚类后的地点 ID；无 GPS 为 undefined
  createdAt: number; // 入库时间
}

export interface Location {
  id: string;
  name: string; // 短名，如 "中山桥"
  fullName: string; // 完整地址，如 "甘肃省兰州市城关区中山桥"
  centerLat: number;
  centerLng: number;
  photoIds: string[];
  visitDays: number[]; // 按天去重后的日期戳（当天 00:00，ms）
  visitCount: number; // = visitDays.length
  yearCounts: Record<number, number>; // { 2024: 3, 2025: 2 }
  coverPhotoId?: string;
  updatedAt: number;
}
