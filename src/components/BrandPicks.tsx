import Image from "next/image";
import Link from "next/link";
import type { ProductWithRelations } from "@/lib/types";
import { effectiveRating } from "@/lib/types";
import { buildRakutenUrl } from "@/lib/affiliate";

// 目的別に最初に見てほしいブランドと代表商品。価格・評価は商品データから表示する。
const PICKS: { purpose: string; product: string; reason: string }[] = [
  { purpose: "安く始めたい", product: "muji-sensitive-toner", reason: "大容量で続けやすい価格。化粧水・乳液・洗顔まで手頃にそろいます。" },
  { purpose: "洗顔から保湿までそろえたい", product: "orbis-mr-wash", reason: "洗顔・化粧水・保湿の3ステップが分かりやすく、何を買うか迷いにくいブランドです。" },
  { purpose: "1本で済ませたい", product: "zigen-all-in-one-gel", reason: "化粧水から乳液までの役割を1本にまとめたオールインワンが看板商品です。" },
  { purpose: "乾燥・敏感肌が気になる", product: "curel-intensive-moisture-cream", reason: "乾燥性敏感肌向けのブランド。家族と一緒に使えます。" },
  { purpose: "ニキビ・テカリが気になる", product: "null-face-wash", reason: "男性の肌悩みに絞ったブランドで、薬用の洗顔料があります。" },
  { purpose: "30代からのエイジングケア", product: "astalift-men-monom-moisturizer", reason: "富士フイルムのメンズライン。年齢に応じた保湿ケアがそろいます。" },
  { purpose: "デパコス・プレゼント", product: "shiseido-men-lotion", reason: "洗顔から美容液、クリームまでそろう国内デパコスの定番です。" },
  { purpose: "メイクを試したい", product: "uno-face-color-creator", reason: "ドラッグストアで買いやすい価格のBBクリーム。最初の1本に選びやすいです。" },
];

export function BrandPicks({ products }: { products: ProductWithRelations[] }) {
  const picks = PICKS.flatMap((pick) => {
    const product = products.find((p) => p.slug === pick.product);
    return product?.brands ? [{ ...pick, product, brand: product.brands }] : [];
  });

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {picks.map(({ purpose, reason, product, brand }) => {
        const { rating, count } = effectiveRating(product);
        return (
          <div key={purpose} className="flex flex-col border border-border rounded-lg p-3 sm:p-4 bg-white">
            <p className="text-xs text-foreground-muted mb-1">{purpose}</p>
            <h3 className="text-base font-bold mb-2">
              <Link href={`/brands/${brand.slug}`} className="text-foreground hover:underline underline-offset-2">
                {brand.name}
              </Link>
            </h3>
            <p className="hidden sm:block text-xs text-foreground-muted leading-relaxed mb-3">{reason}</p>
            <div className="mt-auto">
              <Link href={`/products/${product.slug}`} className="group flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-center mb-3">
                <span className="relative w-14 h-14 shrink-0 bg-background-secondary rounded overflow-hidden">
                  {product.image_url && (
                    <Image src={product.image_url} alt="" fill sizes="56px" className="object-contain p-1" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-foreground leading-snug group-hover:underline underline-offset-2">
                    {product.name}
                  </span>
                  <span className="block text-xs text-foreground-muted mt-0.5">
                    {product.price != null && `¥${product.price.toLocaleString()}`}
                    {rating != null && (count ?? 0) > 0 && ` ★${rating.toFixed(1)}（${count?.toLocaleString()}件）`}
                  </span>
                </span>
              </Link>
              <a
                href={buildRakutenUrl({ keyword: `${brand.name} ${product.name}`, url: product.affiliate_links?.rakuten })}
                target="_blank"
                rel="nofollow sponsored noopener"
                className="block text-center text-xs font-bold px-3 py-2 rounded bg-[#BF0000] text-white hover:bg-[#A00000] transition-colors"
              >
                楽天で見る
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
