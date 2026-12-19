import Link from "next/link";
import type { ReviewDigest } from "@/lib/reviewDigests";
import type { ProductWithRelations } from "@/lib/types";
import { effectiveRating } from "@/lib/types";
import { buildRakutenUrl } from "@/lib/affiliate";

export function ReviewDigestSection({
  product,
  digest,
  products,
}: {
  product: ProductWithRelations;
  digest: ReviewDigest;
  products: ProductWithRelations[];
}) {
  const fullName = (p: ProductWithRelations) => {
    const brand = p.brands?.name ?? "";
    return p.name.startsWith(brand) ? p.name : `${brand} ${p.name}`;
  };
  const rows = [
    product,
    ...digest.compareSlugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is ProductWithRelations => p != null),
  ];

  return (
    <section id="reviews" className="mt-12 max-w-3xl scroll-mt-24">
      <h2 className="text-xl font-bold text-foreground mb-1">{fullName(product)}の口コミ・評判まとめ</h2>
      <p className="text-xs text-foreground-muted mb-6">{digest.source}</p>

      <div className="space-y-5">
        {digest.themes.map((t) => (
          <div key={t.title} className="border-l-2 border-foreground pl-4">
            <h3 className="text-base font-bold text-foreground mb-1">
              <span className="text-xs font-medium text-foreground-muted mr-2">
                {t.tone === "good" ? "良い口コミ" : "気になる点"}
              </span>
              {t.title}
            </h3>
            <p className="text-sm text-foreground-muted leading-relaxed">{t.text}</p>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-8">
        {[
          { title: "向いている人", items: digest.fits },
          { title: "向いていない人", items: digest.notFits },
        ].map((g) => (
          <div key={g.title} className="border border-border rounded-lg p-5">
            <h3 className="text-sm font-bold text-foreground mb-3">{g.title}</h3>
            <ul className="space-y-2 list-disc ml-4">
              {g.items.map((x) => (
                <li key={x} className="text-sm text-foreground-muted leading-relaxed">{x}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold text-foreground mt-10 mb-3">使い方のよくある疑問</h3>
      <dl className="space-y-4">
        {digest.tips.map((t) => (
          <div key={t.q}>
            <dt className="text-sm font-bold text-foreground mb-1">{t.q}</dt>
            <dd className="text-sm text-foreground-muted leading-relaxed">{t.a}</dd>
          </div>
        ))}
      </dl>

      <h3 className="text-lg font-bold text-foreground mt-10 mb-3">似た商品と比べる</h3>
      <div className="overflow-x-auto border border-border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-background-secondary text-xs text-foreground-muted">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">商品</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">価格</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">評価</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const { rating, count } = effectiveRating(p);
              return (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-3 py-2.5">
                    {p.id === product.id ? (
                      <span className="font-bold">{fullName(p)}</span>
                    ) : (
                      <Link href={`/products/${p.slug}`} className="underline underline-offset-2 hover:no-underline">
                        {fullName(p)}
                      </Link>
                    )}
                    <a
                      href={buildRakutenUrl({ keyword: fullName(p), url: p.affiliate_links?.rakuten })}
                      target="_blank"
                      rel="nofollow sponsored noopener"
                      className="block w-fit mt-1.5 whitespace-nowrap text-[11px] font-bold px-2.5 py-1 rounded bg-[#BF0000] text-white hover:bg-[#A00000]"
                    >
                      楽天で見る
                    </a>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {p.price != null ? `¥${p.price.toLocaleString()}` : "—"}
                    {p.volume && <span className="block text-[11px] text-foreground-muted">{p.volume}</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {rating != null && (count ?? 0) > 0 ? (
                      <>
                        ★{rating.toFixed(1)}
                        <span className="block text-[11px] text-foreground-muted">{count?.toLocaleString()}件</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
