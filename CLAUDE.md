# CLAUDE.md

纯前端"回忆相册"：导入照片 → EXIF GPS 反向地理编码 → 按地名+距离聚类 → 按天去重统计"去过几次某地"。

**隐私**：照片只在浏览器（IndexedDB）；唯一外发的是 GPS 坐标用于查地名。**不要**把任何照片数据发到外部。

## 技术栈

Vite + React + TS（严格） · Tailwind · Zustand · Dexie · exifr · framer-motion · BigDataCloud（无 key 反向地理编码）

## 命令

```bash
npm run dev          # http://localhost:5173/
npm run build
npx tsc -b           # 提交前必须通过
```

## 目录

```
src/
├── lib/             # 业务层（与 UI 无关，主题切换不影响）
│   ├── db.ts        # Dexie；window.__resetAlbum() 清库调试
│   ├── exif.ts      # 时间 fallback：DateTimeOriginal → CreateDate → tag 36867 → mtime
│   ├── geo.ts       # BigDataCloud + 繁→简字典 + 坐标缓存
│   ├── cluster.ts   # haversine + union-find，阈值 150m
│   ├── stats.ts     # 按天去重（用 Y-M-D 键避免时区切日）
│   ├── rebuild.ts ingest.ts thumbnail.ts readDrop.ts blobUrl.ts
├── store/           # albumStore（业务）+ themeStore（localStorage 持久化）
├── hooks/usePhotos.ts
└── components/
    ├── ThemeSwitcher.tsx
    ├── minimalist/  # 极简编辑体套件
    └── polaroid/    # 拍立得套件
```

## 双主题系统（重要）

`body[data-theme="minimalist|polaroid"]` 控制全局样式；两套组件并存。

**修改规则**：
- 业务逻辑（lib / store/album / hooks / types）→ 改一处
- UI 结构/视觉 → **必须**两套都改
- Tailwind 命名空间分明：极简用 `ink/canvas/surface/border/secondary`；拍立得用 `ink-warm/paper/sepia/accent`

## 容易踩的坑

1. **GPS** 用 `exifr.gps(file)`，**不要**自己解 `GPSLatitude` 数组（会拿到 `[deg,min,sec]`）。
2. **地名精度**：BigDataCloud 在国内只到"街道/区"级，拿不到"中山桥"这种 POI 名。要换源只改 `geo.ts`。
3. **繁体**：BigDataCloud 常返回繁体（"蘭州市"），`geo.ts` 内 `T2S` 字典按需扩展。
4. **重复导入**：用 `name+size+lastModified` 指纹去重（`ingest.ts`）。
5. **极简主题禁止 emoji**（minimalist-ui 风格约束）。

## 测试

`sample-photos/` 下 20 张程序生成的带 EXIF 占位图，拖进浏览器即可。预期：7 地点 / 共 14 次 / 今年 7 次。

## Git

- `polaroid` 分支：纯拍立得快照
- `minimalist-ui` 分支（当前）：双主题完整版
