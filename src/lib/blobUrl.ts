// Blob → objectURL 缓存。组件卸载时不主动 revoke（照片 Blob 生命周期 = 整个 app）。
const cache = new WeakMap<Blob, string>();

export function blobUrl(blob: Blob): string {
  const hit = cache.get(blob);
  if (hit) return hit;
  const url = URL.createObjectURL(blob);
  cache.set(blob, url);
  return url;
}
