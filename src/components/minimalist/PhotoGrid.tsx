import type { Photo } from "../../types";
import { blobUrl } from "../../lib/blobUrl";

interface Props {
  photos: Photo[];
  coverPhotoId?: string;
  selectable?: boolean;
  onSelectCover?: (id: string) => void;
  onPreview?: (photo: Photo) => void;
}

/** 极简照片网格：1px 边框、4px 圆角、hover 极淡阴影。
 *  封面标记用极淡黄色徽章；非封面 hover 出现 SET COVER 文字按钮。 */
export default function PhotoGrid({
  photos,
  coverPhotoId,
  selectable = false,
  onSelectCover,
  onPreview,
}: Props) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
      {photos.map((p) => {
        const isCover = p.id === coverPhotoId;
        return (
          <div
            key={p.id}
            className="group relative aspect-square overflow-hidden rounded-md border border-border bg-canvas transition-shadow duration-200 hover:shadow-subtle"
          >
            <img
              src={blobUrl(p.thumb)}
              alt={p.name}
              className="h-full w-full cursor-pointer object-cover"
              onClick={() => onPreview?.(p)}
              loading="lazy"
            />

            {/* 封面标记：极淡黄底徽章 */}
            {isCover && (
              <div className="absolute left-2 top-2 rounded bg-accent-yellow-bg px-1.5 py-0.5">
                <span
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: "#956400" }}
                >
                  cover
                </span>
              </div>
            )}

            {/* 非封面 hover：SET COVER 文字按钮 */}
            {selectable && !isCover && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCover?.(p.id);
                }}
                className="absolute right-2 top-2 rounded bg-surface/95 px-2 py-1 opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink">
                  set cover
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
