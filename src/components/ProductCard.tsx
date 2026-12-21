import Image from "next/image";
import Link from "next/link";
import { isUnisex } from "@/lib/brands";
import type { ProductWithRelations } from "@/lib/types";
import { effectiveRating } from "@/lib/types";

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const { rating, count, source } = effectiveRating(product);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block bg-white rounded-lg border border-border overflow-hidden text-navy hover:border-navy transition-colors"
    >
      <div className="aspect-square bg-mist flex items-center justify-center p-6 relative overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-contain p-4 mix-blend-multiply"
          />
        ) : (
          <div className="w-16 h-24 bg-border rounded" />
        )}
      </div>
      <div className="p-3">
        {product.brands && (
          <p className="text-xs text-foreground-muted mb-1">
            {product.brands.name}
            {isUnisex(product) && (
              <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] border border-border rounded">男女兼用</span>
            )}
          </p>
        )}
        <h3 className="text-sm font-bold leading-snug mb-2 line-clamp-2">
          {product.name}
        </h3>
        {rating != null && (
          <p className="mb-2 text-[13px]">
            <span className="font-bold">★{rating}</span>
            {count != null && (
              <span className="ml-1 text-foreground-muted">
                {source === "amazon" ? "Amazon" : "楽天"} {count.toLocaleString()}件
              </span>
            )}
          </p>
        )}
        {product.price != null && (
          <p className="text-base font-black">
            &yen;{product.price.toLocaleString()}
          </p>
        )}
      </div>
    </Link>
  );
}
