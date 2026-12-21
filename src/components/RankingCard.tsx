import Image from "next/image";
import Link from "next/link";
import { PurchaseLink } from "@/components/PurchaseLink";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";
import { isUnisex } from "@/lib/brands";
import { tagInfo } from "@/lib/tags";
import { effectiveRating, type ProductWithRelations } from "@/lib/types";

// ランキングや診断結果の1商品。商品ページを開かなくても購入先へ進めるようにする。
export function RankingCard({
  product,
  rank,
  placement,
  reason,
}: {
  product: ProductWithRelations;
  /** 順位を出さない一覧（診断結果・ギフト）では省略する */
  rank?: number;
  placement: "ranking" | "ranking_category" | "diagnosis" | "gift";
  /** 診断結果・ギフトのおすすめ理由。あれば悩みの代わりに出す */
  reason?: string;
}) {
  const { rating, count, source } = effectiveRating(product);
  const keyword = `${product.brands?.name ?? ""} ${product.name}`;
  const pro = product.ai_review_pros?.[0];
  const concerns = (product.concerns ?? []).flatMap((c) => tagInfo(c)?.short ?? []).slice(0, 2);
  // 総合は種類が混ざるので、何の商品かを先に出す
  const summary = [
    placement !== "ranking_category" ? product.categories?.name : null,
    reason ? null : concerns.length > 0 ? `${concerns.join("・")}が気になる人に` : null,
  ]
    .filter(Boolean)
    .join("｜");
  const buttonClass =
    "flex-1 inline-flex items-center justify-center py-3 text-sm font-bold rounded-lg transition-colors";

  return (
    <li className="bg-white border border-border rounded-lg p-3 md:p-5 text-navy md:flex md:items-center md:gap-6">
      <Link href={`/products/${product.slug}`} className="group flex flex-1 min-w-0 items-center gap-3 md:gap-6">
        {rank != null && (
          <span
            className={`shrink-0 w-7 md:w-14 text-center font-black leading-none ${
              rank <= 3 ? "text-[40px] md:text-5xl" : "text-2xl md:text-3xl"
            } ${rank >= 10 ? "tracking-tighter" : ""}`}
          >
            {rank}
          </span>
        )}
        <div className="relative shrink-0 w-24 h-28 min-[360px]:w-28 min-[360px]:h-32 md:w-36 md:h-36 rounded-lg overflow-hidden bg-mist">
          {product.image_url && (
            <Image src={product.image_url} alt={product.name} fill sizes="144px" className="object-contain p-2 mix-blend-multiply" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-foreground-muted">
            {product.brands?.name}
            {isUnisex(product) && (
              <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] border border-border rounded">男女兼用</span>
            )}
          </p>
          <h3 className="text-base md:text-lg font-bold leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {product.name}
          </h3>
          {summary && <p className="mt-1 text-xs text-foreground-muted">{summary}</p>}
          {reason && <p className="mt-1 text-[13px] font-bold leading-snug">{reason}</p>}
          {product.price != null && (
            <p className="mt-2 text-xl font-black leading-none">&yen;{product.price.toLocaleString()}</p>
          )}
          {rating != null && (
            <p className="mt-2 text-[13px]">
              <span className="font-bold">★{rating}</span>
              {count != null && (
                <span className="ml-1 text-foreground-muted">
                  {source === "amazon" ? "Amazon" : "楽天"} {count.toLocaleString()}件
                </span>
              )}
            </p>
          )}
          {pro && !reason && <p className="hidden md:block mt-2 text-sm text-foreground-muted line-clamp-1">{pro}</p>}
        </div>
      </Link>
      <div className="mt-3 md:mt-0 flex md:flex-col gap-2 md:w-48 md:shrink-0">
        <PurchaseLink
          href={buildRakutenUrl({ keyword, url: product.affiliate_links?.rakuten })}
          rel="nofollow sponsored noopener"
          className={`${buttonClass} bg-[#BF0000] text-white hover:bg-[#A00000]`}
          product={product.slug}
          destination="rakuten"
          placement={placement}
        >
          楽天で見る
        </PurchaseLink>
        <PurchaseLink
          href={buildAmazonUrl({ keyword, url: product.affiliate_links?.amazon })}
          rel="sponsored nofollow noopener"
          className={`${buttonClass} border border-navy hover:bg-navy hover:text-white`}
          product={product.slug}
          destination="amazon"
          placement={placement}
        >
          Amazonで見る
        </PurchaseLink>
      </div>
    </li>
  );
}
