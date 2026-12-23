import { parseVolume } from "./format";

/** カテゴリ一般の使い方（商品個別の公式使用法ではない） */
export type CategoryUsage = {
  order: string;
  timing: string;
  amount: string;
  time: string;
};

export const categoryUsage: Record<string, CategoryUsage> = {
  "face-wash": {
    order: "スキンケアの最初のステップ",
    timing: "朝・夜の1日2回",
    amount: "泡立てて使う量の目安は1回約2g（2cm程度）",
    time: "所要時間は1分ほど",
  },
  toner: {
    order: "洗顔のあと、乳液・クリームの前",
    timing: "朝・夜の1日2回",
    amount: "1回約2ml（500円玉大）",
    time: "所要時間は1分ほど",
  },
  emulsion: {
    order: "洗顔→化粧水のあとに使う",
    timing: "朝・夜の1日2回",
    amount: "1回約1ml（パール粒大）",
    time: "所要時間は30秒ほど",
  },
  "all-in-one": {
    order: "洗顔のあと、これ1本で完了",
    timing: "朝・夜の1日2回",
    amount: "1回約2ml（500円玉大）",
    time: "所要時間は1分以内",
  },
  serum: {
    order: "化粧水のあと、乳液・クリームの前",
    timing: "朝・夜の1日2回",
    amount: "1回約0.5ml（数滴〜パール粒大）",
    time: "所要時間は30秒ほど",
  },
  "moisturizing-cream": {
    order: "スキンケアの最後（化粧水・乳液のあと）",
    timing: "主に夜（朝も使ってOK）",
    amount: "1回約0.5g（パール粒大）",
    time: "所要時間は30秒ほど",
  },
  sunscreen: {
    order: "朝のスキンケアの最後",
    timing: "朝（外出前）",
    amount: "1回の量はパッケージの表示を目安に",
    time: "所要時間は30秒ほど",
  },
  "bb-cream": {
    order: "朝のスキンケアのあと、仕上げに",
    timing: "朝（外出前）",
    amount: "1回の量はパッケージの表示を目安に",
    time: "所要時間は1分ほど",
  },
};

/** 1ヶ月あたり価格の前提（使う量が決めやすいカテゴリのみ） */
export const monthlyAssumption: Record<string, { perDay: number; perUse: number }> = {
  "face-wash": { perDay: 2, perUse: 2 },
  toner: { perDay: 2, perUse: 2 },
  emulsion: { perDay: 2, perUse: 1 },
  "all-in-one": { perDay: 2, perUse: 2 },
  serum: { perDay: 2, perUse: 0.5 },
  "moisturizing-cream": { perDay: 2, perUse: 0.5 },
};

/** 1ヶ月（30日）あたりの価格の目安。容量・価格・前提がなければ null */
export function monthlyCost(
  categorySlug: string | null | undefined,
  price: number | null,
  volume: string | null | undefined
): { yen: number; perDay: number; perUse: number; unit: "mL" | "g" } | null {
  const a = categorySlug ? monthlyAssumption[categorySlug] : undefined;
  const v = parseVolume(volume);
  if (!a || !v || price == null) return null;
  const yen = Math.round((price / v.amount) * a.perUse * a.perDay * 30);
  return { yen, ...a, unit: v.unit };
}
