import Image from "next/image";
import Link from "next/link";
import { PurchaseLink } from "@/components/PurchaseLink";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";
import type { ResolvedGiftItem } from "@/lib/gift";
import { effectiveRating } from "@/lib/types";

// /gift 専用の商品カード。商品画像とパッケージの印象を主役にする。
export function GiftCard({ item, compact = false }: { item: ResolvedGiftItem; compact?: boolean }) {
  const { product } = item;
  const { rating, count, source } = effectiveRating(product);
  const keyword = `${product.brands?.name ?? ""} ${product.name}`;
  const buttonClass =
    "flex-1 inline-flex items-center justify-center py-3 text-sm font-medium rounded transition-colors";

  return (
    <article className="h-full flex flex-col">
      <Link href={`/products/${product.slug}`} className="group block">
        <div
          className={`relative overflow-hidden rounded-lg border border-border bg-white ${compact ? "aspect-square" : "aspect-[4/5]"}`}
        >
          {product.image_url && (
            <Image
              src={product.image_url}
              alt={keyword}
              fill
              sizes={compact ? "(max-width: 768px) 65vw, 30vw" : "(max-width: 768px) 80vw, 33vw"}
              className={`object-contain transition-transform duration-500 group-hover:scale-[1.03] ${compact ? "p-6" : "p-8"}`}
            />
          )}
        </div>
        <p className="mt-4 text-xs text-foreground-muted">
          {product.brands?.name}
          {product.categories && <span className="ml-2">{product.categories.name}</span>}
        </p>
        <h4 className="mt-1 text-base font-bold text-foreground leading-snug group-hover:underline underline-offset-4">
          {product.name}
        </h4>
        {rating != null && (
          <p className="mt-2 flex items-center gap-1 text-sm text-foreground">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#111" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="font-medium">{rating}</span>
            <span className="text-xs text-foreground-muted">
              （{source === "amazon" ? "Amazon" : "楽天"}{count != null && ` ${count.toLocaleString()}件`}）
            </span>
          </p>
        )}
      </Link>

      {!compact && <p className="mt-3 text-sm text-foreground leading-relaxed">{item.look}</p>}
      <p className="mt-3 text-sm text-foreground-muted leading-relaxed">{item.forWho}</p>

      <div className="mt-auto pt-4">
        {product.price != null && (
          <p className="mb-3 text-lg font-bold text-foreground">
            &yen;{product.price.toLocaleString()}
            {product.volume && (
              <span className="ml-2 text-xs font-normal text-foreground-muted">{product.volume}</span>
            )}
          </p>
        )}
        <div className="flex gap-2">
          <PurchaseLink
            href={buildRakutenUrl({ keyword, url: product.affiliate_links?.rakuten })}
            rel="nofollow sponsored noopener"
            className={`${buttonClass} bg-[#BF0000] text-white hover:bg-[#A00000]`}
            product={product.slug}
            destination="rakuten"
            placement="gift"
          >
            楽天で見る
          </PurchaseLink>
          <PurchaseLink
            href={buildAmazonUrl({ keyword, url: product.affiliate_links?.amazon })}
            rel="sponsored nofollow noopener"
            className={`${buttonClass} border border-foreground text-foreground hover:bg-foreground hover:text-white`}
            product={product.slug}
            destination="amazon"
            placement="gift"
          >
            Amazonで見る
          </PurchaseLink>
        </div>
      </div>
    </article>
  );
}
