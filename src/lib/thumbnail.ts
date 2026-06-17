/**
 * 用 canvas 生成缩略图 Blob（保持原始宽高比，长边压到 maxSide）。
 * 失败时返回 null（调用方退回用原图）。
 */
export async function makeThumbnail(
  file: File,
  maxSide = 480
): Promise<{ thumb: Blob | null; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    let { width, height } = img;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { thumb: null, width, height };
    ctx.drawImage(img, 0, 0, w, h);

    const thumb = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.82)
    );
    return { thumb, width, height };
  } catch {
    return { thumb: null, width: 0, height: 0 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
