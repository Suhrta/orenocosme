// パートナー向けギフトページ（/gift）の定義。
// 「ギフト向きか」「どんな人に合うか」は DB に無い情報なので、ここで手動キュレーションする。
// 価格は DB の値を使い、価格帯の振り分けも自動で行う（価格更新でズレないよう、価格や評価の数字は文中に書かない）。

import type { ProductWithRelations } from "./types";

export const GIFT_UPDATED_AT = "2026-12-22";

export type GiftItem = {
  slug: string;
  forWho: string; // どんな男性に向いているか
};

export const giftItems: GiftItem[] = [
  {
    slug: "botchan-flower-moisturizer",
    forWho: "服や雑貨の色づかいを楽しむ、遊び心のある彼に。シトラス系の香りはしっかりめ。",
  },
  {
    slug: "botchan-forest-toner",
    forWho: "さっぱりした使い心地が好きで、香りも楽しみたい彼に。",
  },
  {
    slug: "bulk-homme-face-wash",
    forWho: "モノトーン好きで、まずは洗顔から始めたい彼に。",
  },
  {
    slug: "orbis-mr-lotion",
    forWho: "香りつきが苦手な彼に。無香料なので好みがわからなくても選びやすい1本。",
  },
  {
    slug: "magnifique-milk",
    forWho: "しっとりした保湿が好きな彼に。片手で押せるポンプ式。",
  },
  {
    slug: "null-all-in-one-mist",
    forWho: "スキンケアが面倒な彼に。洗顔後に吹きかけるだけで終わります。",
  },
  {
    slug: "three-men-balancing-stem-jelly-wash",
    forWho: "天然由来の素材や香りにこだわる彼に。精油の香りはしっかりめ。",
  },
  {
    slug: "astalift-men-lotion",
    forWho: "年齢に合わせたケアを始めたい、30代からの彼・夫に。",
  },
  {
    slug: "zigen-all-in-one-gel",
    forWho: "黒い小物が好きで、ケアは1本で済ませたい彼に。",
  },
  {
    slug: "aesop-toner",
    forWho: "インテリアや香りにこだわる彼に。ハーブ系の香りは好みを確かめておくと安心。",
  },
  {
    slug: "shiseido-men-lotion",
    forWho: "仕事のある日も使いやすい、さっぱり系が好きな彼・夫に。",
  },
  {
    slug: "three-men-lotion",
    forWho: "持ち物の質感にこだわる、落ち着いた雰囲気の彼に。",
  },
  {
    slug: "andgino-aqua-mois",
    forWho: "ケアを1本で済ませたい彼に。無香料で、香りの好みを気にせず贈れます。",
  },
  {
    slug: "lab-series-water-lotion",
    forWho: "ベタつきが苦手な彼に。香りは控えめで、毎日たっぷり使えるサイズ。",
  },
  {
    slug: "clinique-men-face-wash",
    forWho: "皮脂やテカリが気になる彼に。無香料の洗顔料です。",
  },
  {
    slug: "clinique-men-moisturizing-lotion",
    forWho: "乾燥が気になるけれど、ベタつくのは嫌いな彼・夫に。",
  },
  {
    slug: "shiseido-men-ultimune",
    forWho: "節目の贈り物に。自分ではなかなか買わない、特別な1本を渡したいときに。",
  },
  {
    slug: "labseries-serum",
    forWho: "基本のケアはもう続けている、ワンランク上を試したい彼・夫に。",
  },
];

// ページ冒頭に大きく見せる3点
export const giftHeroSlugs = ["three-men-lotion", "botchan-flower-moisturizer", "andgino-aqua-mois"];

export type GiftPriceBand = {
  id: string;
  label: string;
  note: string;
  match: (price: number) => boolean;
};

export const giftPriceBands: GiftPriceBand[] = [
  { id: "price-under-3000", label: "3,000円以下", note: "気軽に渡せる", match: (price) => price <= 3000 },
  { id: "price-3000-5000", label: "3,000〜5,000円", note: "迷ったらここ", match: (price) => price > 3000 && price < 5000 },
  { id: "price-over-5000", label: "5,000円以上", note: "誕生日・記念日に", match: (price) => price >= 5000 },
];

// 冒頭で一番目立たせる価格帯
export const GIFT_MAIN_BAND = "price-3000-5000";

export const giftPersonas: { id: string; label: string; slugs: string[] }[] = [
  { id: "for-busy", label: "面倒くさがり", slugs: ["null-all-in-one-mist", "zigen-all-in-one-gel", "andgino-aqua-mois"] },
  { id: "for-stylish", label: "持ち物にこだわる", slugs: ["aesop-toner", "three-men-lotion", "botchan-flower-moisturizer"] },
  { id: "for-dry", label: "顔がカサつく", slugs: ["orbis-mr-lotion", "magnifique-milk", "clinique-men-moisturizing-lotion"] },
  { id: "for-shine", label: "顔がテカる", slugs: ["shiseido-men-lotion", "lab-series-water-lotion", "botchan-forest-toner"] },
];

export const giftTips = ["迷ったら、1本で終わるもの", "香りがわからなければ無香料", "お届け日は購入先で確認"];

export type ResolvedGiftItem = GiftItem & { product: ProductWithRelations };

/** キュレーションリストを DB の商品と突き合わせる。DB から消えた商品は表示しない。 */
export function resolveGiftItems(all: ProductWithRelations[]): ResolvedGiftItem[] {
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return giftItems.flatMap((item) => {
    const product = bySlug.get(item.slug);
    return product ? [{ ...item, product }] : [];
  });
}
