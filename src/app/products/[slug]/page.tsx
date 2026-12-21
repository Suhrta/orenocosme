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
import { effectiveRating } from "@/lib/types";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";
import { formatDate, unitPrice } from "@/lib/format";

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
  const { rating, count: ratingCount } = effectiveRating(product);
  const digest = reviewDigests[product.slug];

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 md:pb-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square bg-background-secondary rounded-lg flex items-center justify-center p-8 relative overflow-hidden">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-8"
                priority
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
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mt-1 mb-4">
              {product.name}
            </h1>

            {category && (
              <span className="inline-block text-xs px-3 py-1 bg-background-secondary text-foreground-muted rounded-full mb-4">
                {category.name}
              </span>
            )}

            {product.price != null && (
              <div className="mb-6">
                <p className="text-3xl font-bold text-foreground">
                  &yen;{product.price.toLocaleString()}
                  {product.volume && (
                    <span className="text-sm font-normal text-foreground-muted ml-2">
                      ({product.volume}
                      {unitPrice(product.price, product.volume) && ` ・ ${unitPrice(product.price, product.volume)}`})
                    </span>
                  )}
                </p>
                <p className="text-xs text-foreground-muted mt-1">
                  ※ 価格は参考価格です。実際の販売価格は各販売サイトでご確認ください。
                  {formatDate(product.updated_at) && `（価格・評価の更新日: ${formatDate(product.updated_at)}）`}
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

            {(product.amazon_rating != null ||
              product.rakuten_rating != null) && (
              <div className="flex items-center gap-4 mb-6">
                {product.amazon_rating != null && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium px-2 py-1 bg-[#FF9900] text-white rounded">
                      Amazon
                    </span>
                    <div className="flex items-center gap-1">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="#FF9900"
                        stroke="none"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      <span className="text-sm font-medium">
                        {product.amazon_rating}
                      </span>
                      {product.amazon_review_count != null && (
                        <span className="text-xs text-foreground-muted">
                          ({product.amazon_review_count.toLocaleString()}件)
                        </span>
                      )}
                    </div>
                  </div>
                )}
                {product.rakuten_rating != null && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium px-2 py-1 bg-[#BF0000] text-white rounded">
                      楽天
                    </span>
                    <div className="flex items-center gap-1">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="#BF0000"
                        stroke="none"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      <span className="text-sm font-medium">
                        {product.rakuten_rating}
                      </span>
                      {product.rakuten_review_count != null && (
                        <span className="text-xs text-foreground-muted">
                          ({product.rakuten_review_count.toLocaleString()}件)
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {digest && (
              <div className="bg-background-secondary rounded-lg p-4 mb-6">
                <p className="text-xs font-bold text-foreground mb-1">口コミの結論</p>
                <p className="text-sm text-foreground leading-relaxed">{digest.verdict}</p>
                <a href="#reviews" className="inline-block text-xs text-foreground underline underline-offset-2 mt-2">
                  口コミの詳しいまとめを見る
                </a>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {product.affiliate_links?.a8 && (
                <a
                  href={product.affiliate_links.a8}
                  target="_blank"
                  rel="nofollow noopener"
                  className="flex-1 inline-flex items-center justify-center px-6 py-3 bg-foreground text-white font-medium rounded hover:bg-foreground/90 transition-colors text-sm"
                >
                  公式サイトで購入
                </a>
              )}
              <PurchaseLink
                href={rakutenUrl}
                rel="nofollow sponsored noopener"
                className="flex-1 inline-flex items-center justify-center px-6 py-3 bg-[#BF0000] text-white font-medium rounded hover:bg-[#A00000] transition-colors text-sm"
                product={product.slug}
                destination="rakuten"
                placement="top"
              >
                楽天市場で購入
              </PurchaseLink>
              <PurchaseLink
                href={amazonUrl}
                rel="sponsored nofollow noopener"
                className="flex-1 inline-flex items-center justify-center px-6 py-3 border border-foreground text-foreground font-medium rounded hover:bg-foreground hover:text-white transition-colors text-sm"
                product={product.slug}
                destination="amazon"
                placement="top"
              >
                Amazonで購入
              </PurchaseLink>
            </div>

            {(product.skin_types?.length > 0 || product.concerns?.length > 0) && (
              <div className="mt-8">
                <p className="text-xs font-bold text-foreground mb-2">こんな肌・悩みの人に</p>
                <div className="flex flex-wrap gap-2">
                  {[...(product.skin_types ?? []), ...(product.concerns ?? [])].map((t) => {
                    const info = tagInfo(t);
                    if (!info) return null;
                    return (
                      <Link
                        key={t}
                        href={`/concerns/${t}`}
                        className="text-xs px-3 py-1.5 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
                      >
                        {info.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AI Review - Pros & Cons */}
            {((product.ai_review_pros && product.ai_review_pros.length > 0) ||
              (product.ai_review_cons && product.ai_review_cons.length > 0)) && (
              <div className="mt-8 space-y-4">
                {product.ai_review_pros && product.ai_review_pros.length > 0 && (
                  <div className="bg-green-50 rounded-lg p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-full bg-green-200 text-green-800 flex items-center justify-center text-xs font-bold">
                        +
                      </span>
                      <h3 className="text-sm font-bold text-foreground">
                        メリット
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {product.ai_review_pros.map((pro, i) => (
                        <li
                          key={i}
                          className="text-sm text-foreground flex gap-2"
                        >
                          <span className="text-green-600 shrink-0 font-bold">+</span>
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {product.ai_review_cons && product.ai_review_cons.length > 0 && (
                  <div className="bg-red-50 rounded-lg p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-full bg-red-200 text-red-800 flex items-center justify-center text-xs font-bold">
                        -
                      </span>
                      <h3 className="text-sm font-bold text-foreground">
                        デメリット
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {product.ai_review_cons.map((con, i) => (
                        <li
                          key={i}
                          className="text-sm text-foreground flex gap-2"
                        >
                          <span className="text-red-600 shrink-0 font-bold">-</span>
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {digest && <ReviewDigestSection product={product} digest={digest} products={allProducts} />}

        {inFeatures.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-foreground mb-4">この商品が掲載されている特集</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {inFeatures.map((f) => (
                <Link
                  key={f.slug}
                  href={`/features/${f.slug}`}
                  className="flex items-center gap-2 border border-border rounded-lg p-3 bg-white hover:shadow-md transition-all"
                >
                  <span className="text-sm font-bold text-foreground leading-snug">{f.shortTitle}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {compareWith.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-foreground mb-4">人気商品と比較する</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {compareWith.map(({ key, other }) => (
                <Link
                  key={key}
                  href={`/compare/${key}`}
                  className="flex items-center justify-between gap-3 border border-border rounded-lg p-3 bg-white hover:shadow-md transition-all"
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
            <h2 className="text-lg font-bold text-foreground mb-1">ほかの{category.name}と比べる</h2>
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
            <h2 className="text-lg font-bold text-foreground mb-4">{brand.name}のほかの商品</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {sameBrand.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {mentionedIn.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-foreground mb-4">この商品が登場する記事</h2>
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
              className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
            >
              {category.name}のおすすめランキング →
            </Link>
          )}
          {brand && (
            <Link
              href={`/brands/${brand.slug}`}
              className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
            >
              {brand.name}の商品一覧 →
            </Link>
          )}
          <Link
            href="/ranking"
            className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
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
          className="flex-1 inline-flex items-center justify-center py-3 bg-[#BF0000] text-white font-medium rounded text-sm"
          product={product.slug}
          destination="rakuten"
          placement="sticky_bar"
        >
          楽天市場で購入
        </PurchaseLink>
        <PurchaseLink
          href={amazonUrl}
          rel="sponsored nofollow noopener"
          className="flex-1 inline-flex items-center justify-center py-3 border border-foreground text-foreground font-medium rounded text-sm"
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
