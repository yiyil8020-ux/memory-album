interface EmptyStateProps {
  onPickFiles: () => void;
  onPickFolder: () => void;
}

export default function EmptyState({ onPickFiles, onPickFolder }: EmptyStateProps) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      {/* 胶片图标 */}
      <div className="relative mb-8">
        <div className="film-strip h-[140px] w-[180px] rounded-md px-3 py-5">
          <div className="flex h-full w-full items-center justify-center rounded-sm bg-gradient-to-br from-accent/20 to-sepia/30">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3a342c"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="12" cy="12" r="3.5" />
              <path d="M8.5 3v2.5M15.5 3v2.5M8.5 18.5V21M15.5 18.5V21" />
            </svg>
          </div>
        </div>
      </div>

      <h1 className="font-hand text-5xl text-ink-warm mb-3">回忆相册</h1>
      <p className="text-sepia text-base mb-1 max-w-md">
        把照片拖进来，或选择文件夹
      </p>
      <p className="text-sepia/70 text-sm mb-8 max-w-md">
        会自动读取位置和时间，把同一地点的照片叠在一起，
        数一数你一共去过几次
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onPickFiles}
          className="rounded-full bg-accent px-7 py-3 font-medium text-white shadow-lg shadow-accent/30 transition hover:bg-accentdark hover:shadow-accent/40 active:scale-95"
        >
          选择照片
        </button>
        <button
          onClick={onPickFolder}
          className="rounded-full border border-sepia/40 bg-white/50 px-7 py-3 font-medium text-ink-warm backdrop-blur transition hover:bg-white/80 active:scale-95"
        >
          选择文件夹
        </button>
      </div>

      <p className="mt-10 text-xs text-sepia/60 max-w-sm">
        🔒 所有照片只在你的浏览器里处理，不会上传到任何服务器。
        仅 GPS 坐标会查询一次地名（用于显示）。
      </p>
    </div>
  );
}
