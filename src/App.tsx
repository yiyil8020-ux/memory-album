import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import EmptyState from "./components/EmptyState";
import Overview from "./components/Overview";
import LocationDetail from "./components/LocationDetail";
import ErrorToast from "./components/ErrorToast";
import { useAlbumStore } from "./store/albumStore";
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

  // 拖拽
  const [dragging, setDragging] = useState(false);

  if (hasData === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="eyebrow">loading</span>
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

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 backdrop-blur-sm">
          <div className="rounded-xl border border-dashed border-ink/40 bg-surface px-10 py-8 text-center shadow-subtle">
            <div className="eyebrow mb-3">drop here</div>
            <p className="font-serif text-3xl text-ink tracking-tightish">
              松手放下
            </p>
            <p className="mt-1 text-sm text-secondary">把照片或文件夹拖到这里</p>
          </div>
        </div>
      )}

      {importing && (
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
      )}

      {/* 错误 toast */}
      <AnimatePresence>
        {error && <ErrorToast message={error} onDismiss={() => setError(null)} />}
      </AnimatePresence>

      {!hasData ? (
        <EmptyState
          onPickFiles={() => fileRef.current?.click()}
          onPickFolder={() => dirRef.current?.click()}
        />
      ) : (
        <AnimatePresence mode="wait">
          {openLoc ? (
            <LocationDetail
              key={`detail-${openLoc.id}`}
              location={openLoc}
              onClose={() => openLocation(null)}
              onCoverChange={handleCoverChange}
            />
          ) : (
            <Overview
              key="overview"
              locations={locations}
              onOpen={(id) => openLocation(id)}
              onAdd={() => fileRef.current?.click()}
            />
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
