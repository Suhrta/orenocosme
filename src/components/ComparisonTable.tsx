"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type ComparisonRow = {
  rank: number;
  slug: string;
  name: string;
  brand: string | null;
  price: number | null;
  unitPrice: string | null;
  unitPriceValue: number | null;
  rating: number | null;
  count: number | null;
  skinTypes: string[];
  suited: string[];
};

type Sort = "rank" | "price" | "unit";

const SORTS: { key: Sort; label: string }[] = [
  { key: "rank", label: "ランキング順" },
  { key: "price", label: "価格が安い順" },
  { key: "unit", label: "容量あたりが安い順" },
];

export function ComparisonTable({
  rows,
  skinOptions,
}: {
  rows: ComparisonRow[];
  skinOptions: { key: string; label: string }[];
}) {
  const [skin, setSkin] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("rank");

  const visible = useMemo(() => {
    const filtered = skin ? rows.filter((r) => r.skinTypes.includes(skin)) : rows;
    const key = (r: ComparisonRow) =>
      sort === "price" ? r.price : sort === "unit" ? r.unitPriceValue : r.rank;
    // 値が無い商品は末尾に回す
    return [...filtered].sort((a, b) => (key(a) ?? Infinity) - (key(b) ?? Infinity));
  }, [rows, skin, sort]);

  const chip = (active: boolean) =>
    `shrink-0 px-3 py-1.5 text-xs rounded-full border transition-colors ${
      active
        ? "bg-foreground text-white border-foreground font-medium"
        : "bg-white text-foreground-muted border-border hover:border-foreground hover:text-foreground"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-2 mb-3">
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="肌質で絞り込む">
          <span className="shrink-0 self-center text-xs text-foreground-muted w-14">肌質</span>
          <button type="button" className={chip(skin === null)} aria-pressed={skin === null} onClick={() => setSkin(null)}>
            すべて
          </button>
          {skinOptions.map((o) => (
            <button
              key={o.key}
              type="button"
              className={chip(skin === o.key)}
              aria-pressed={skin === o.key}
              onClick={() => setSkin(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="並び替え">
          <span className="shrink-0 self-center text-xs text-foreground-muted w-14">並び替え</span>
          {SORTS.map((o) => (
            <button
              key={o.key}
              type="button"
              className={chip(sort === o.key)}
              aria-pressed={sort === o.key}
              onClick={() => setSort(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-foreground-muted py-6 text-center border border-border rounded-lg">
          この肌質向けの商品はまだありません。
        </p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-lg -mx-4 sm:mx-0">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-background-secondary text-xs text-foreground-muted">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium w-12">順位</th>
                <th scope="col" className="px-3 py-2 text-left font-medium">商品</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">価格</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">容量あたり</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">口コミ評価</th>
                <th scope="col" className="px-3 py-2 text-left font-medium">向いている人</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.slug} className="border-t border-border">
                  <td className="px-3 py-2.5 font-bold text-foreground">{r.rank}</td>
                  <td className="px-3 py-2.5">
                    <Link href={`/products/${r.slug}`} className="hover:underline underline-offset-2">
                      {r.brand && <span className="block text-[11px] text-foreground-muted">{r.brand}</span>}
                      <span className="font-medium text-foreground">{r.name}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {r.price != null ? `¥${r.price.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap text-foreground-muted">{r.unitPrice ?? "—"}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {r.rating != null ? (
                      <>
                        ★{r.rating}
                        {r.count != null && (
                          <span className="block text-[11px] text-foreground-muted">{r.count.toLocaleString()}件</span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-foreground-muted">{r.suited.join("・") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
