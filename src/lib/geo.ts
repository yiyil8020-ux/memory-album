// 反向地理编码：GPS 坐标 → 中文地名
// 使用 BigDataCloud 免费的 client-side 端点（无需 API key、CORS 友好、支持中文）
// 国内精度到 区/街道 级（如"城关区"、"靖远路街道"）。
// 隐私：只发送 lat/lng 两个数字，照片本身绝不离开本机。

interface GeoName {
  name: string; // 短名，最细一级（区/街道）
  fullName: string; // 完整地址
}

interface BdcAdmin {
  name?: string;
  order?: number;
  adminLevel?: number;
}

interface BdcResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  principalSublocality?: string;
  localityInfo?: {
    administrative?: BdcAdmin[];
    other?: Array<{ name?: string }>;
  };
}

// 坐标缓存（量化到 0.001° ≈ 111m，避免重复请求）
const cache = new Map<string, GeoName>();
const KEY_UNDEF = "__no_gps__";

function key(lat: number, lng: number): string {
  return `${lat.toFixed(3)},${lng.toFixed(3)}`;
}

/** 坐标 → 地名（带缓存）；失败时回退到坐标字符串。 */
export async function reverseGeocode(lat: number, lng: number): Promise<GeoName> {
  const k = key(lat, lng);
  const hit = cache.get(k);
  if (hit) return hit;

  let result: GeoName;
  try {
    const url =
      `https://api.bigdatacloud.net/data/reverse-geocode-client` +
      `?latitude=${lat}&longitude=${lng}&localityLanguage=zh`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`geo ${res.status}`);
    const data: BdcResponse = await res.json();
    result = pickName(data);
  } catch {
    // 离线/失败：用坐标兜底，至少能分组
    result = { name: `(${lat.toFixed(3)}, ${lng.toFixed(3)})`, fullName: "未知地点" };
  }

  cache.set(k, result);
  return result;
}

/** 从 BDC 响应里挑最具体、最像 POI/短名的字段 */
function pickName(d: BdcResponse): GeoName {
  // administrative 按 order 升序：order 小的粗（国家/省），大的细（区/街道）
  const admins = (d.localityInfo?.administrative ?? [])
    .filter((a) => a && a.name && a.order != null)
    .sort((a, b) => (a.order! - b.order!));

  // 跳过国家一级（太粗），取其余；name 用最细一级
  const meaningful = admins.filter((a) => (a.adminLevel ?? 0) >= 3); // 省(3)以下才有意义
  const chain = (meaningful.length ? meaningful : admins)
    .map((a) => a.name!)
    .filter(Boolean);

  // 其它候选：子区 / 具体地点
  const otherNames =
    d.localityInfo?.other?.map((x) => x.name).filter((n): n is string => !!n) ?? [];
  if (d.principalSublocality) otherNames.unshift(d.principalSublocality);

  // name 优先用具体描述，否则取 chain 最细一级，再否则 city
  const name =
    firstMeaningful(otherNames) ??
    chain[chain.length - 1] ??
    d.city ??
    "未知地点";

  // fullName：省 / 市 / 区 链（去重，繁→简）
  const fullName = dedupe([...chain, ...(d.locality ? [d.locality] : [])]).join(" ") ||
    d.city ||
    name;

  return { name: clean(toSimplified(name)), fullName: clean(toSimplified(fullName)) };
}

/** 简单繁→简：覆盖 BDC 在国内返回的常见繁体字（蘭→兰 等）。
 *  完整转换需引入字典库；这里只处理地名高频字，够用。 */
const T2S: Record<string, string> = {
  蘭: "兰", 廣: "广", 東: "东", 區: "区", 縣: "县", 市: "市",
  萬: "万", 烏: "乌", 魯: "鲁", 嶧: "峄", 鄭: "郑", 開: "开",
  遼: "辽", 寧: "宁", 銀: "银", 興: "兴", 撫: "抚", 隴: "陇",
  慶: "庆", 餘: "余", 龍: "龙", 號: "号", 灘: "滩",
  鄆: "郓", 膠: "胶", 嶗: "崂", 滄: "沧", 蓬: "蓬", 長: "长",
  春: "春", 陽: "阳", 陰: "阴", 鄂: "鄂", 閩: "闽", 臺: "台",
  雲: "云", 貴: "贵", 陝: "陕", 韓: "韩",
};
function toSimplified(s: string): string {
  let out = "";
  for (const ch of s) out += T2S[ch] ?? ch;
  return out;
}

function firstMeaningful(arr: string[]): string | undefined {
  return arr.find((x) => x && x.length > 0 && !/^\d+$/.test(x));
}

function dedupe(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const a of arr) {
    if (!a) continue;
    if (seen.has(a)) continue;
    seen.add(a);
    out.push(a);
  }
  return out;
}

function clean(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}

export { KEY_UNDEF };
