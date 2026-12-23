import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProducts,
  getArticles,
  getRankedProducts,
} from "@/lib/data";
import { PurchaseLink } from "@/components/PurchaseLink";
import { ProductCard } from "@/components/ProductCard";
import { ReviewDigestSection } from "@/components/ReviewDigestSection";
import { reviewDigests } from "@/lib/reviewDigests";
import { articlesForProduct } from "@/lib/linking";
import { features, resolveSection } from "@/lib/features";
import { tagInfo } from "@/lib/tags";
import { getComparePairs } from "@/lib/compare";
import { isUnisex } from "@/lib/brands";
import { effectiveRating } from "@/lib/types";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";
import { formatDate, unitPrice } from "@/lib/format";
import { categoryUsage, monthlyCost } from "@/lib/usage";

export const revalidate = 3600;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/products/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const brandName = product.brands?.name;
  const categoryName = product.categories?.name;
  const title =
    product.seo_title ||
    `${brandName ? brandName + " " : ""}${product.name}の口コミ・評判${categoryName ? `｜${categoryName}` : ""}【2026年】`;
  const pros = product.ai_review_pros?.slice(0, 2).join("、");
  const description = product.meta_description || `${brandName ? brandName + "の" : ""}${product.name}の口コミ・評判をAI分析。${pros ? `${pros}など、` : ""}メリット・デメリット・価格・Amazon評価をまとめました。`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://oreno-cosme.com/products/${product.slug}`,
    },
    openGraph: {
      title: `${title} | オレのコスメ`,
      description,
      ...(product.image_url && {
        images: [{ url: product.image_url }],
      }),
    },
  };
}

export default async function ProductDetailPage(
  props: PageProps<"/products/[slug]">
) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const brand = product.brands;
  const category = product.categories;
  const usage = category ? categoryUsage[category.slug] : undefined;
  const monthly = monthlyCost(category?.slug, product.price, product.volume);
  const { rating, count: ratingCount } = effectiveRating(product);
  const digest = reviewDigests[product.slug];
  const ratings = [
    { label: "Amazon", rating: product.amazon_rating, count: product.amazon_review_count },
    { label: "楽天", rating: product.rakuten_rating, count: product.rakuten_review_count },
  ].filter((r) => r.rating != null);

  const productUrl = `https://oreno-cosme.com/products/${product.slug}`;
  const keyword = `${brand?.name ?? ""} ${product.name}`;
  const rakutenUrl = buildRakutenUrl({ keyword, url: product.affiliate_links?.rakuten });
  const amazonUrl = buildAmazonUrl({ keyword, url: product.affiliate_links?.amazon });

  const [allProducts, allArticles, rankedInCategory, comparePairs] = await Promise.all([
    getProducts(),
    getArticles(),
    category ? getRankedProducts(category.slug) : Promise.resolve([]),
    getComparePairs(),
  ]);
  const compareWith = comparePairs
    .filter((c) => c.a.id === product.id || c.b.id === product.id)
    .map((c) => ({ key: c.key, other: c.a.id === product.id ? c.b : c.a }));

  // 同じカテゴリの代替候補: ランキング上位から自分と同ブランドを除いて4件。
  // ランキング掲載条件を満たさない商品が多いカテゴリは、同カテゴリの残りで補う。
  const sameCategory = [
    ...rankedInCategory,
    ...allProducts.filter(
      (p) => p.category_id === product.category_id && !rankedInCategory.some((r) => r.id === p.id)
    ),
  ];
  const alternatives = sameCategory
    .filter((p) => p.id !== product.id && p.brand_id !== product.brand_id)
    .slice(0, 4);
  const sameBrand = allProducts
    .filter((p) => p.brand_id === product.brand_id && p.id !== product.id)
    .slice(0, 4);
  const mentionedIn = articlesForProduct(product, allArticles, allProducts).slice(0, 5);
  const inFeatures = features.filter((f) =>
    f.sections.some((s) => resolveSection(s, allProducts).some((p) => p.id === product.id))
  );

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: productUrl,
    description: product.description ?? undefined,
    ...(product.image_url && { image: product.image_url }),
    ...(brand && {
      brand: { "@type": "Brand", name: brand.name },
    }),
    ...(product.price != null && {
      offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "JPY",
        availability: "https://schema.org/InStock",
      },
    }),
    ...(rating != null &&
      (ratingCount ?? 0) > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: rating,
          bestRating: 5,
          reviewCount: ratingCount,
        },
      }),
  };

  const breadcrumbTrail = [
    { name: "トップ", item: "https://oreno-cosme.com" },
    { name: "商品一覧", item: "https://oreno-cosme.com/products" },
    ...(category
      ? [{ name: category.name, item: `https://oreno-cosme.com/ranking/${category.slug}` }]
      : []),
    { name: product.name, item: productUrl },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbTrail.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: b.item,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="text-xs text-foreground-muted flex items-center gap-1 flex-wrap">
          <Link href="/" className="hover:text-foreground transition-colors">
            トップ
          </Link>
          <span>/</span>
          <Link
            href="/products"
            className="hover:text-foreground transition-colors"
          >
            商品一覧
          </Link>
          <span>/</span>
          {category && (
            <>
              <Link
                href={`/ranking/${category.slug}`}
                className="hover:text-foreground transition-colors"
              >
                {category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 md:pb-16 text-navy">
        <div className="grid md:grid-cols-2 gap-5 md:gap-12">
          <div className="h-56 md:h-auto md:aspect-square md:self-start bg-mist rounded-lg flex items-center justify-center p-8 relative overflow-hidden">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-4 md:p-8 mix-blend-multiply"
                preload
              />
            ) : (
              <div className="w-24 h-36 bg-border rounded" />
            )}
          </div>

          <div>
            {brand && (
              <Link
                href={`/brands/${brand.slug}`}
                className="text-sm text-foreground-muted hover:text-foreground transition-colors"
              >
                {brand.name}
              </Link>
            )}
            {isUnisex(product) && (
              <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] text-foreground-muted border border-border rounded">男女兼用</span>
            )}
            <h1 className="text-2xl md:text-3xl font-black leading-snug mt-1">
              {product.name}
            </h1>

            {ratings.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-x-4 text-[13px]">
                {ratings.map((r) => (
                  <span key={r.label}>
                    <span className="text-base font-black">★{r.rating}</span>
                    <span className="ml-1 text-foreground-muted">
                      {r.label}
                      {r.count != null && ` ${r.count.toLocaleString()}件`}
                    </span>
                  </span>
                ))}
              </p>
            )}

            {product.price != null && (
              <div className="mt-3 mb-5">
                <p className="text-3xl font-black">
                  &yen;{product.price.toLocaleString()}
                  {product.volume && (
                    <span className="text-sm font-normal text-foreground-muted ml-2">
                      ({product.volume}
                      {unitPrice(product.price, product.volume) && ` ・ ${unitPrice(product.price, product.volume)}`})
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-foreground-muted mt-1">
                  参考価格です。実際の価格は購入先でご確認ください。
                  {formatDate(product.updated_at) && `（${formatDate(product.updated_at)}更新）`}
                </p>
                {monthly && (
                  <p className="text-sm font-bold mt-2">
                    1ヶ月あたり約&yen;{monthly.yen.toLocaleString()}
                    <span className="text-[11px] font-normal text-foreground-muted ml-1">
                      （1日{monthly.perDay}回・1回約{monthly.perUse}{monthly.unit === "mL" ? "ml" : "g"}で使った場合の目安）
                    </span>
                  </p>
                )}
              </div>
            )}

            {usage && (
              <div className="mb-6 rounded-lg border border-border p-4">
                <h3 className="text-sm font-bold text-foreground mb-2">使い方の目安</h3>
                <ul className="space-y-1 text-sm text-foreground-muted">
                  <li>順番：{usage.order}</li>
                  <li>タイミング：{usage.timing}</li>
                  <li>量：{usage.amount}</li>
                  <li>{usage.time}</li>
                </ul>
                <p className="text-[11px] text-foreground-muted mt-2">
                  {category?.name}の一般的な使い方です。詳しい使い方は商品パッケージ・公式サイトで確認してください。
                </p>
              </div>
            )}

            {product.description && (
              <p className="text-sm text-foreground-muted leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {product.features && product.features.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-bold text-foreground mb-3">特徴</h3>
                <ul className="space-y-2">
                  {product.features.map((f, i) => (
                    <li
                      key={i}
                      className="text-sm text-foreground-muted flex gap-2"
                    >
                      <span className="text-foreground">-</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* スマホは画面下の固定購入バーと重なるため、公式サイト以外のボタンは出さない */}
            <div className="flex flex-col sm:flex-row gap-3">
              {product.affiliate_links?.a8 && (
                <a
                  href={product.affiliate_links.a8}
                  target="_blank"
                  rel="nofollow noopener"
                  className="flex-1 inline-flex items-center justify-center px-4 py-4 bg-navy text-white font-bold rounded-lg hover:opacity-90 transition-colors text-sm"
                >
                  公式サイトで購入
                </a>
              )}
              <PurchaseLink
                href={rakutenUrl}
                rel="nofollow sponsored noopener"
                className="flex-1 hidden md:inline-flex items-center justify-center px-4 py-4 bg-[#BF0000] text-white font-bold rounded-lg hover:bg-[#A00000] transition-colors text-sm"
                product={product.slug}
                destination="rakuten"
                placement="top"
              >
                楽天市場で購入
              </PurchaseLink>
              <PurchaseLink
                href={amazonUrl}
                rel="sponsored nofollow noopener"
                className="flex-1 hidden md:inline-flex items-center justify-center px-4 py-4 border border-navy font-bold rounded-lg hover:bg-navy hover:text-white transition-colors text-sm"
                product={product.slug}
                destination="amazon"
                placement="top"
              >
                Amazonで購入
              </PurchaseLink>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-3">
              {[
                { title: "メリット", mark: "○", items: product.ai_review_pros ?? [] },
                { title: "デメリット", mark: "△", items: product.ai_review_cons ?? [] },
              ]
                .filter((g) => g.items.length > 0)
                .map((g) => (
                  <div key={g.title} className="lg:rounded-lg lg:border lg:border-border lg:bg-mist lg:p-3">
                    <h2 className="text-base font-black">{g.title}</h2>
                    <ul className="mt-2 space-y-1.5 lg:mt-1.5 lg:space-y-1">
                      {g.items.map((text) => (
                        <li key={text} className="flex gap-2 text-[15px] leading-snug lg:text-sm">
                          <span aria-hidden="true" className="font-black">{g.mark}</span>
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>

            {digest && (
              <div className="bg-mist rounded-lg p-4 mt-6">
                <p className="text-xs font-bold mb-1">口コミの結論</p>
                <p className="text-sm leading-relaxed">{digest.verdict}</p>
                <a href="#reviews" className="inline-block text-xs underline underline-offset-2 mt-2">
                  口コミの詳しいまとめを見る
                </a>
              </div>
            )}

            {(product.skin_types?.length > 0 || product.concerns?.length > 0) && (
              <div className="mt-6 lg:mt-5">
                <p className="text-base font-black mb-2">こんな肌・悩みの人に</p>
                <div className="flex flex-wrap gap-2">
                  {[...(product.skin_types ?? []), ...(product.concerns ?? [])].map((t) => {
                    const info = tagInfo(t);
                    if (!info) return null;
                    return (
                      <Link
                        key={t}
                        href={`/concerns/${t}`}
                        className="text-[13px] font-bold px-3 py-2 border border-border rounded-full hover:border-navy transition-colors"
                      >
                        {info.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {digest && <ReviewDigestSection product={product} digest={digest} products={allProducts} />}

        {inFeatures.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-black mb-4">この商品が掲載されている特集</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {inFeatures.map((f) => (
                <Link
                  key={f.slug}
                  href={`/features/${f.slug}`}
                  className="flex items-center gap-2 border border-border rounded-lg p-3 bg-white hover:border-navy transition-colors"
                >
                  <span className="text-sm font-bold text-foreground leading-snug">{f.shortTitle}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {compareWith.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-black mb-4">人気商品と比較する</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {compareWith.map(({ key, other }) => (
                <Link
                  key={key}
                  href={`/compare/${key}`}
                  className="flex items-center justify-between gap-3 border border-border rounded-lg p-3 bg-white hover:border-navy transition-colors"
                >
                  <span className="text-sm text-foreground leading-snug">
                    <span className="text-xs text-foreground-muted">vs </span>
                    {other.brands?.name} {other.name}
                  </span>
                  <span className="text-xs text-foreground-muted shrink-0">比較 →</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {alternatives.length > 0 && category && (
          <section className="mt-12">
            <h2 className="text-xl font-black mb-1">ほかの{category.name}と比べる</h2>
            <p className="text-xs text-foreground-muted mb-4">口コミ評価の高い{category.name}から、他ブランドの商品を表示しています</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {alternatives.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {sameBrand.length > 0 && brand && (
          <section className="mt-12">
            <h2 className="text-xl font-black mb-4">{brand.name}のほかの商品</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {sameBrand.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {mentionedIn.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-black mb-4">この商品が登場する記事</h2>
            <ul className="divide-y divide-border border-y border-border">
              {mentionedIn.map((a) => (
                <li key={a.slug}>
                  <Link href={`/articles/${a.slug}`} className="block py-3 text-sm text-foreground hover:underline underline-offset-2">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="mt-12 pt-8 border-t border-border flex flex-wrap gap-3">
          {category && (
            <Link
              href={`/ranking/${category.slug}`}
              className="text-sm px-4 py-2 border border-border rounded-full font-bold hover:border-navy transition-colors"
            >
              {category.name}のおすすめランキング →
            </Link>
          )}
          {brand && (
            <Link
              href={`/brands/${brand.slug}`}
              className="text-sm px-4 py-2 border border-border rounded-full font-bold hover:border-navy transition-colors"
            >
              {brand.name}の商品一覧 →
            </Link>
          )}
          <Link
            href="/ranking"
            className="text-sm px-4 py-2 border border-border rounded-full font-bold hover:border-navy transition-colors"
          >
            メンズコスメ総合ランキング →
          </Link>
        </nav>
      </section>

      {/* スマホ用の固定購入バー（md以上では非表示） */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex gap-2">
        <PurchaseLink
          href={rakutenUrl}
          rel="nofollow sponsored noopener"
          className="flex-1 inline-flex items-center justify-center py-3 bg-[#BF0000] text-white font-bold rounded-lg text-sm"
          product={product.slug}
          destination="rakuten"
          placement="sticky_bar"
        >
          楽天市場で購入
        </PurchaseLink>
        <PurchaseLink
          href={amazonUrl}
          rel="sponsored nofollow noopener"
          className="flex-1 inline-flex items-center justify-center py-3 border border-navy text-navy font-bold rounded-lg text-sm"
          product={product.slug}
          destination="amazon"
          placement="sticky_bar"
        >
          Amazonで購入
        </PurchaseLink>
      </div>
    </>
  );
}
