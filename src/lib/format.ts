/** 日本時間の「2026/12/15」形式 */
export function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
}

/** 2つの日付が日本時間で別の日か */
export function isDifferentDay(a: string | null | undefined, b: string | null | undefined): boolean {
  const fa = formatDate(a);
  const fb = formatDate(b);
  return fa != null && fb != null && fa !== fb;
}

/** "150ml" / "90g" → { amount: 150, unit: "mL" } */
export function parseVolume(volume: string | null | undefined): { amount: number; unit: "mL" | "g" } | null {
  const m = volume?.trim().match(/^([\d.]+)\s*(ml|mL|ML|g|G)$/);
  if (!m) return null;
  const amount = Number(m[1]);
  if (!amount) return null;
  return { amount, unit: /g/i.test(m[2]) ? "g" : "mL" };
}

/** 1mL（1g）あたりの価格。容量か価格が無ければ null */
export function unitPrice(price: number | null, volume: string | null | undefined): string | null {
  const v = parseVolume(volume);
  if (!v || price == null) return null;
  const per = price / v.amount;
  return `¥${per < 10 ? per.toFixed(1) : Math.round(per).toLocaleString()}/${v.unit}`;
}
