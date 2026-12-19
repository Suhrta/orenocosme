import type { ProductWithRelations } from "./types";

// 記事本文の {{price:商品slug}} を、商品データの現在の価格（例: 2,420）に置き換える。
// 価格は毎週更新されるので、本文に数字を直接書くと商品ページとずれてしまう。
const PRICE_TOKEN = /\{\{price:([a-z0-9-]+)\}\}/g;

export function resolvePriceTokens(text: string, products: ProductWithRelations[]): string {
  if (!text.includes("{{price:")) return text;
  const prices = new Map(products.map((p) => [p.slug, p.price]));
  return text.replace(PRICE_TOKEN, (_, slug: string) => prices.get(slug)?.toLocaleString("ja-JP") ?? "—");
}
