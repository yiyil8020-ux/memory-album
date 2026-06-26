# 回忆相册 (Memory Album)

纯前端照片回忆相册应用，导入照片后自动提取 GPS 信息并按地点聚类，记录你去过的地方。

## 功能特性

- 📷 照片导入：支持批量拖拽导入照片
- 📍 GPS 提取：自动从照片 EXIF 数据中提取 GPS 坐标
- 🗺️ 反向地理编码：将坐标转换为地名（使用 BigDataCloud API）
- 📊 地点聚类：基于距离的智能聚类算法（阈值 150m）
- 📅 按天统计：按天去重统计去过某地的次数
- 🎨 双主题系统：支持极简风格和拍立得风格切换

## 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式**：Tailwind CSS
- **状态管理**：Zustand
- **本地存储**：Dexie (IndexedDB)
- **图片处理**：exifr (EXIF 数据提取)
- **动画**：Framer Motion

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173/ 查看应用。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用说明

1. 打开应用后，将照片拖拽到页面上
2. 应用会自动提取照片中的 GPS 信息
3. 系统会根据地理位置自动聚类
4. 查看统计信息，了解你去过哪些地方、去过几次

## 隐私说明

- 所有照片数据仅存储在浏览器本地 (IndexedDB)
- 唯一的网络请求是将 GPS 坐标发送到 BigDataCloud 进行反向地理编码
- 不会上传任何照片数据到外部服务器

## 项目结构

```
src/
├── lib/             # 业务逻辑层
│   ├── db.ts        # 数据库操作
│   ├── exif.ts      # EXIF 数据提取
│   ├── geo.ts       # 地理编码
│   ├── cluster.ts   # 聚类算法
│   └── stats.ts     # 统计分析
├── store/           # 状态管理
├── hooks/           # React Hooks
└── components/      # UI 组件
    ├── minimalist/  # 极简风格组件
    └── polaroid/    # 拍立得风格组件
```

## 开发说明

- 使用 `npx tsc -b` 进行类型检查
- 测试照片位于 `sample-photos/` 目录
- 支持双主题切换：极简风格和拍立得风格

## 许可证

MIT
