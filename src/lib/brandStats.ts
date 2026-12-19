import type { Brand, ProductWithRelations } from "./types";
import { effectiveRating } from "./types";
import { buildRakutenUrl } from "./affiliate";

// 百貨店のカウンターで扱われるブランド。販路は商品データから分からないので手で管理する。
const DEPACOS_SLUGS = new Set([
  "shiseido-men",
  "three-for-men",
  "aesop",
  "kiehls",
  "clinique-for-men",
  "lab-series",
]);

export type BrandTier = "low" | "middle" | "depacos";

export const BRAND_TIERS: { key: BrandTier; label: string }[] = [
  { key: "low", label: "プチプラ（中心価格1,500円未満）" },
  { key: "middle", label: "ミドル（1,500円以上）" },
  { key: "depacos", label: "デパコス" },
];

export type BrandStat = {
  slug: string;
  name: string;
  count: number;
  minPrice: number | null;
  maxPrice: number | null;
  medianPrice: number | null;
  // 口コミ件数で重み付けした平均評価
  rating: number | null;
  reviews: number;
  categories: string[];
  top: { slug: string; name: string; rakutenUrl: string } | null;
  tier: BrandTier | null;
};

export function brandStat(brand: Brand, products: ProductWithRelations[]): BrandStat {
  const prices = products
    .map((p) => p.price)
    .filter((n): n is number => n != null)
    .sort((a, b) => a - b);
  const mid = Math.floor(prices.length / 2);
  const medianPrice =
    prices.length === 0
      ? null
      : prices.length % 2
        ? prices[mid]
        : Math.round((prices[mid - 1] + prices[mid]) / 2);

  const rated = products
    .map((p) => ({ p, ...effectiveRating(p) }))
    .filter((r) => r.rating != null && (r.count ?? 0) > 0);
  const reviews = rated.reduce((sum, r) => sum + (r.count ?? 0), 0);
  const weighted = rated.reduce((sum, r) => sum + (r.rating ?? 0) * (r.count ?? 0), 0);
  const top = [...rated].sort((a, b) => (b.count ?? 0) - (a.count ?? 0))[0]?.p ?? products[0];

  return {
    slug: brand.slug,
    name: brand.name,
    count: products.length,
    minPrice: prices[0] ?? null,
    maxPrice: prices[prices.length - 1] ?? null,
    medianPrice,
    // 件数が少なすぎる評価は比較に使わない（ランキングの最低件数と同じ10件）
    rating: reviews >= 10 ? Math.round((weighted / reviews) * 10) / 10 : null,
    reviews,
    categories: [...new Set(products.map((p) => p.categories?.name).filter((n): n is string => !!n))],
    top: top
      ? {
          slug: top.slug,
          name: top.name,
          rakutenUrl: buildRakutenUrl({ keyword: `${brand.name} ${top.name}`, url: top.affiliate_links?.rakuten }),
        }
      : null,
    tier: DEPACOS_SLUGS.has(brand.slug)
      ? "depacos"
      : medianPrice == null
        ? null
        : medianPrice < 1500
          ? "low"
          : "middle",
  };
}

export function priceRange(s: Pick<BrandStat, "minPrice" | "maxPrice">): string {
  if (s.minPrice == null || s.maxPrice == null) return "—";
  const min = `¥${s.minPrice.toLocaleString()}`;
  return s.minPrice === s.maxPrice ? min : `${min}〜¥${s.maxPrice.toLocaleString()}`;
}
