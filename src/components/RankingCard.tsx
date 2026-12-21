import Image from "next/image";
import Link from "next/link";
import { PurchaseLink } from "@/components/PurchaseLink";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";
import { isUnisex } from "@/lib/brands";
import { tagInfo } from "@/lib/tags";
import { effectiveRating, type ProductWithRelations } from "@/lib/types";

// ランキングの1商品。商品ページを開かなくても購入先へ進めるようにする。
export function RankingCard({
  product,
  rank,
  placement,
}: {
  product: ProductWithRelations;
  rank: number;
  placement: "ranking" | "ranking_category";
}) {
  const { rating, count } = effectiveRating(product);
  const keyword = `${product.brands?.name ?? ""} ${product.name}`;
  const pro = product.ai_review_pros?.[0];
  const concerns = (product.concerns ?? []).flatMap((c) => tagInfo(c)?.short ?? []).slice(0, 2);
  // 総合は種類が混ざるので、何の商品かを先に出す
  const summary = [
    placement === "ranking" ? product.categories?.name : null,
    concerns.length > 0 ? `${concerns.join("・")}が気になる人に` : null,
  ]
    .filter(Boolean)
    .join("｜");
  const buttonClass =
    "flex-1 inline-flex items-center justify-center py-3 text-sm font-bold rounded-lg transition-colors";

  return (
    <li className="bg-white border border-border rounded-lg p-3 md:p-5 md:flex md:items-center md:gap-6">
      <Link href={`/products/${product.slug}`} className="group relative flex flex-1 min-w-0 items-center gap-4 md:gap-6">
        <span
          className={`absolute z-10 top-0 left-0 w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${
            rank <= 3 ? "bg-foreground text-white" : "bg-white border border-border text-foreground"
          }`}
        >
          {rank}
        </span>
        <div className="relative shrink-0 w-28 h-28 md:w-32 md:h-32">
          {product.image_url && (
            <Image src={product.image_url} alt={product.name} fill sizes="128px" className="object-contain p-2" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-foreground-muted">
            {product.brands?.name}
            {isUnisex(product) && (
              <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] border border-border rounded">男女兼用</span>
            )}
          </p>
          <h3 className="text-base md:text-lg font-bold text-foreground leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {product.name}
          </h3>
          {summary && <p className="mt-1 text-xs text-foreground-muted">{summary}</p>}
          <p className="mt-1 text-sm text-foreground">
            <span className="font-bold">★{rating}</span>
            {count != null && <span className="ml-1 text-xs text-foreground-muted">{count.toLocaleString()}件</span>}
          </p>
          {product.price != null && (
            <p className="text-base font-bold text-foreground">&yen;{product.price.toLocaleString()}</p>
          )}
          {pro && <p className="hidden md:block mt-1 text-sm text-foreground-muted line-clamp-1">{pro}</p>}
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
          className={`${buttonClass} border border-foreground text-foreground hover:bg-foreground hover:text-white`}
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
