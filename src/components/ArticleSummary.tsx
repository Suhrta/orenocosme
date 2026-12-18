import Image from "next/image";
import Link from "next/link";
import type { ProductWithRelations } from "@/lib/types";
import { effectiveRating } from "@/lib/types";
import { tagInfo } from "@/lib/tags";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";

// 記事冒頭の「この記事で紹介している主なアイテム」。
// 本文で最初に登場した順に最大3件を出し、記事を読み進めなくても候補と買い先がわかるようにする。
export function ArticleSummary({ products }: { products: ProductWithRelations[] }) {
  if (products.length < 2) return null;
  const top = products.slice(0, 3);

  return (
    <section aria-labelledby="article-summary" className="mb-8 border-2 border-foreground rounded-lg p-4 sm:p-5">
      <h2 id="article-summary" className="text-sm font-bold text-foreground mb-3">
        この記事で紹介している主なアイテム
      </h2>
      <ol className="space-y-3">
        {top.map((p, i) => {
          const { rating, count } = effectiveRating(p);
          const fullName = `${p.brands?.name ?? ""} ${p.name}`.trim();
          const suited = [...(p.skin_types ?? []), ...(p.concerns ?? [])]
            .map((k) => tagInfo(k)?.short)
            .filter(Boolean)
            .slice(0, 3);
          return (
            <li key={p.id} className="flex gap-3 items-start">
              <span className="shrink-0 w-6 h-6 rounded-full bg-foreground text-white text-xs font-bold flex items-center justify-center mt-1">
                {i + 1}
              </span>
              <Link
                href={`/products/${p.slug}`}
                className="shrink-0 w-14 h-14 bg-background-secondary rounded relative overflow-hidden"
              >
                {p.image_url && (
                  <Image src={p.image_url} alt={p.name} fill sizes="56px" className="object-contain p-1" />
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${p.slug}`} className="block hover:underline underline-offset-2">
                  {p.brands && <span className="block text-[11px] text-foreground-muted">{p.brands.name}</span>}
                  <span className="block text-sm font-bold text-foreground leading-snug">{p.name}</span>
                </Link>
                <p className="text-xs text-foreground-muted mt-0.5">
                  {p.price != null && <span className="font-bold text-foreground mr-2">¥{p.price.toLocaleString()}</span>}
                  {rating != null && (
                    <span>
                      ★{rating}
                      {count != null && `（${count.toLocaleString()}件）`}
                    </span>
                  )}
                </p>
                {suited.length > 0 && (
                  <p className="text-xs text-foreground-muted mt-0.5">
                    向いている人: {suited.join("・")}
                  </p>
                )}
                <div className="flex gap-2 mt-1.5">
                  <a
                    href={buildRakutenUrl({ keyword: fullName, url: p.affiliate_links?.rakuten })}
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    className="text-[11px] font-bold px-2.5 py-1 rounded border border-[#BF0000] bg-[#BF0000] text-white hover:bg-[#A00000]"
                  >
                    楽天で見る
                  </a>
                  <a
                    href={buildAmazonUrl({ keyword: fullName, url: p.affiliate_links?.amazon })}
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    className="text-[11px] font-bold px-2.5 py-1 rounded border border-foreground text-foreground hover:bg-background-secondary"
                  >
                    Amazonで見る
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
