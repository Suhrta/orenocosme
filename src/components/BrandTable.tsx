"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BRAND_TIERS, priceRange, type BrandStat, type BrandTier } from "@/lib/brandStats";

type Sort = "reviews" | "rating" | "price";

const SORTS: { key: Sort; label: string }[] = [
  { key: "reviews", label: "口コミが多い順" },
  { key: "rating", label: "評価が高い順" },
  { key: "price", label: "価格が安い順" },
];

export function BrandTable({ rows }: { rows: BrandStat[] }) {
  const [tier, setTier] = useState<BrandTier | null>(null);
  const [sort, setSort] = useState<Sort>("reviews");

  const visible = useMemo(() => {
    const filtered = tier ? rows.filter((r) => r.tier === tier) : rows;
    return [...filtered].sort((a, b) => {
      if (sort === "price") return (a.medianPrice ?? Infinity) - (b.medianPrice ?? Infinity);
      if (sort === "rating") return (b.rating ?? 0) - (a.rating ?? 0) || b.reviews - a.reviews;
      return b.reviews - a.reviews;
    });
  }, [rows, tier, sort]);

  const chip = (active: boolean) =>
    `shrink-0 px-3 py-1.5 text-xs rounded-full border transition-colors ${
      active
        ? "bg-foreground text-white border-foreground font-medium"
        : "bg-white text-foreground-muted border-border hover:border-foreground hover:text-foreground"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-2 mb-3">
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="価格帯で絞り込む">
          <span className="shrink-0 self-center text-xs text-foreground-muted w-14">価格帯</span>
          <button type="button" className={chip(tier === null)} aria-pressed={tier === null} onClick={() => setTier(null)}>
            すべて
          </button>
          {BRAND_TIERS.map((o) => (
            <button key={o.key} type="button" className={chip(tier === o.key)} aria-pressed={tier === o.key} onClick={() => setTier(o.key)}>
              {o.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="並び替え">
          <span className="shrink-0 self-center text-xs text-foreground-muted w-14">並び替え</span>
          {SORTS.map((o) => (
            <button key={o.key} type="button" className={chip(sort === o.key)} aria-pressed={sort === o.key} onClick={() => setSort(o.key)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-border rounded-lg -mx-4 sm:mx-0">
        <table className="w-full text-sm min-w-[680px]">
          <thead className="bg-background-secondary text-xs text-foreground-muted">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">ブランド</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">価格帯</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">平均評価</th>
              <th scope="col" className="px-3 py-2 text-left font-medium">口コミが多い商品</th>
              <th scope="col" className="px-3 py-2 text-left font-medium">掲載カテゴリ</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.slug} className="border-t border-border">
                <td className="px-3 py-2.5">
                  <Link href={`/brands/${r.slug}`} className="font-medium text-foreground hover:underline underline-offset-2">
                    {r.name}
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">{priceRange(r)}</td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                  {r.rating != null ? (
                    <>
                      ★{r.rating.toFixed(1)}
                      <span className="block text-[11px] text-foreground-muted">{r.reviews.toLocaleString()}件</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5">
                  {r.top ? (
                    <span className="flex items-center justify-between gap-3">
                      <Link href={`/products/${r.top.slug}`} className="hover:underline underline-offset-2">
                        {r.top.name}
                      </Link>
                      <a
                        href={r.top.rakutenUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        aria-label={`${r.name} ${r.top.name}を楽天で見る`}
                        className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded bg-[#BF0000] text-white hover:bg-[#A00000]"
                      >
                        楽天で見る
                      </a>
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5 text-xs text-foreground-muted">{r.categories.join("・")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
