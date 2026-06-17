/**
 * 把 DataTransferItemList 递归展开成 File[]。
 * - 拖单文件 → 单文件
 * - 拖文件夹 → 递归遍历内部全部文件
 * 失败时退回 dataTransfer.files。
 */
export async function readDataTransfer(dt: DataTransfer): Promise<File[]> {
  const items = Array.from(dt.items);
  const hasEntries = items.some((it) => typeof it.webkitGetAsEntry === "function");
  if (!hasEntries) return Array.from(dt.files);

  const out: File[] = [];
  await Promise.all(
    items.map(async (it) => {
      const entry = it.webkitGetAsEntry?.();
      if (!entry) return;
      await walk(entry, out);
    })
  );
  // 兜底：如果 entries 一个都没拿到（某些浏览器），用 files
  if (out.length === 0) return Array.from(dt.files);
  return out;
}

async function walk(
  entry: FileSystemEntry,
  out: File[]
): Promise<void> {
  if (entry.isFile) {
    const f = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject)
    );
    out.push(f);
    return;
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    // readEntries 一次最多 100 条，要循环读完
    const all: FileSystemEntry[] = [];
    while (true) {
      const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
        reader.readEntries(resolve, reject)
      );
      if (batch.length === 0) break;
      all.push(...batch);
    }
    for (const child of all) await walk(child, out);
  }
}
