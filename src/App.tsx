import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import ThemeSwitcher from "./components/ThemeSwitcher";

// 极简编辑体套件
import MinEmptyState from "./components/minimalist/EmptyState";
import MinOverview from "./components/minimalist/Overview";
import MinLocationDetail from "./components/minimalist/LocationDetail";
import MinErrorToast from "./components/minimalist/ErrorToast";

// 拍立得套件
import PolEmptyState from "./components/polaroid/EmptyState";
import PolOverview from "./components/polaroid/Overview";
import PolLocationDetail from "./components/polaroid/LocationDetail";
import PolErrorToast from "./components/polaroid/ErrorToast";

import { useAlbumStore } from "./store/albumStore";
import { useThemeStore } from "./store/themeStore";
import { db } from "./lib/db";
import { ingestFiles } from "./lib/ingest";
import { readDataTransfer } from "./lib/readDrop";

export default function App() {
  const fileRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);
  const [hasData, setHasData] = useState<boolean | null>(null);

  const {
    locations,
    importing,
    progress,
    openLocationId,
    error,
    setLocations,
    setImporting,
    setProgress,
    setError,
    openLocation,
  } = useAlbumStore();

  const theme = useThemeStore((s) => s.theme);

  // 主题→body[data-theme]，每次切换都同步
  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  const openLoc = locations.find((l) => l.id === openLocationId) ?? null;

  const handleCoverChange = (locationId: string, coverPhotoId: string) => {
    setLocations(
      locations.map((l) =>
        l.id === locationId
          ? { ...l, coverPhotoId, updatedAt: Date.now() }
          : l
      )
    );
  };

  // 启动时检查是否有已存数据
  useEffect(() => {
    (async () => {
      const count = await db.locations.count();
      if (count > 0) {
        const locs = await db.locations.orderBy("updatedAt").reverse().toArray();
        setLocations(locs);
        setHasData(true);
      } else {
        setHasData(false);
      }
    })();
  }, [setLocations]);

  const handleFiles = async (files: File[]) => {
    if (!files || files.length === 0) return;
    setImporting(true);
    setProgress(0, files.length);
    setError(null);
    try {
      const result = await ingestFiles(files, (done, total) =>
        setProgress(done, total)
      );
      console.log("[ingest] 完成", result);
      setHasData(result.locations.length > 0);
      setLocations(
        [...result.locations].sort((a, b) => b.updatedAt - a.updatedAt)
      );
    } catch (e) {
      console.error(e);
      setError("导入失败：" + (e instanceof Error ? e.message : String(e)));
    } finally {
      setImporting(false);
      setProgress(0, 0);
    }
  };

  const [dragging, setDragging] = useState(false);

  // 主题套件：把同类组件按主题取一份
  const isMin = theme === "minimalist";
  const EmptyState = isMin ? MinEmptyState : PolEmptyState;
  const Overview = isMin ? MinOverview : PolOverview;
  const LocationDetail = isMin ? MinLocationDetail : PolLocationDetail;
  const ErrorToast = isMin ? MinErrorToast : PolErrorToast;

  if (hasData === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        {isMin ? (
          <span className="eyebrow">loading</span>
        ) : (
          <span className="text-sepia">加载中…</span>
        )}
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={async (e) => {
        e.preventDefault();
        setDragging(false);
        const files = await readDataTransfer(e.dataTransfer);
        handleFiles(files);
      }}
    >
      {/* 隐藏的 file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(Array.from(e.target.files ?? []))}
      />
      <input
        ref={dirRef}
        type="file"
        // @ts-expect-error webkitdirectory 非标准属性
        webkitdirectory=""
        directory=""
        multiple
        className="hidden"
        onChange={(e) => handleFiles(Array.from(e.target.files ?? []))}
      />

      {/* 主题切换器 */}
      <ThemeSwitcher />

      {/* 拖拽蒙层（按主题切样式） */}
      {dragging &&
        (isMin ? (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 backdrop-blur-sm">
            <div className="rounded-xl border border-dashed border-ink/40 bg-surface px-10 py-8 text-center shadow-subtle">
              <div className="eyebrow mb-3">drop here</div>
              <p className="font-serif text-3xl text-ink tracking-tightish">
                松手放下
              </p>
              <p className="mt-1 text-sm text-secondary">
                把照片或文件夹拖到这里
              </p>
            </div>
          </div>
        ) : (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-accent/10 backdrop-blur-sm">
            <div className="rounded-3xl border-4 border-dashed border-accent bg-white/70 px-12 py-10 text-center">
              <p className="font-hand text-4xl text-accent">松手放下</p>
              <p className="text-sepia mt-2">把照片或文件夹拖到这里</p>
            </div>
          </div>
        ))}

      {/* 进度条（按主题切样式） */}
      {importing &&
        (isMin ? (
          <div className="fixed bottom-6 right-6 z-40 w-64 rounded-md border border-border bg-surface p-4 shadow-subtle">
            <div className="flex items-baseline justify-between">
              <span className="eyebrow">importing</span>
              <span className="font-mono text-xs text-secondary">
                {progress.done}/{progress.total}
              </span>
            </div>
            <div className="mt-3 h-px w-full overflow-hidden bg-border">
              <div
                className="h-full bg-ink transition-all duration-200"
                style={{
                  width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="fixed bottom-6 right-6 z-40 rounded-2xl bg-white/90 p-4 shadow-polaroid backdrop-blur">
            <p className="text-sm text-ink-warm">
              正在整理 {progress.done}/{progress.total}
            </p>
            <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-paperdark">
              <div
                className="h-full bg-accent transition-all"
                style={{
                  width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ))}

      {/* 错误 toast */}
      <AnimatePresence>
        {error && (
          <ErrorToast message={error} onDismiss={() => setError(null)} />
        )}
      </AnimatePresence>

      {/* 主视图：根据主题动态切换；切换主题时整页淡出淡入 */}
      <AnimatePresence mode="wait">
        <div key={theme}>
          {!hasData ? (
            <EmptyState
              onPickFiles={() => fileRef.current?.click()}
              onPickFolder={() => dirRef.current?.click()}
            />
          ) : (
            <div className="relative">
              {/* 总览墙始终在底层；展开态时自己会淡出非选中卡片 */}
              <Overview
                key="overview"
                locations={locations}
                expandedLocationId={openLocationId}
                onOpen={(id: string) => openLocation(id)}
                onAdd={() => fileRef.current?.click()}
              />

              {/* 详情覆盖在上层，与 Overview 同时存在 —— 这样照片的
                  共享 layoutId 才能完成从卡片到时间轴的"扑克牌展开"过渡 */}
              <AnimatePresence>
                {openLoc && (
                  <div className="absolute inset-0 z-10">
                    <LocationDetail
                      key={`detail-${openLoc.id}`}
                      location={openLoc}
                      onClose={() => openLocation(null)}
                      onCoverChange={handleCoverChange}
                    />
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </AnimatePresence>
    </div>
  );
}
