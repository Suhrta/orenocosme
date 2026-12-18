import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { brandStat, priceRange } from "@/lib/brandStats";
import {
  getBrands,
  getBrandBySlug,
  getProductsByBrand,
} from "@/lib/data";

export const revalidate = 3600;

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(
  props: PageProps<"/brands/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return {};

  const title = `${brand.name}の口コミ・評判｜おすすめ商品と特徴【2026年】`;
  const description = brand.description
    ? `${brand.name}の${brand.description.slice(0, 60)} ${brand.name}のメンズコスメの口コミ・評価・価格をAI分析でまとめました。`
    : `${brand.name}のメンズコスメの口コミ・評判をAI分析。おすすめ商品・特徴・価格・Amazon評価を一覧で比較できます。`;

  return {
    title,
    description,
    alternates: { canonical: `https://oreno-cosme.com/brands/${brand.slug}` },
  };
}

export default async function BrandDetailPage(
  props: PageProps<"/brands/[slug]">
) {
  const { slug } = await props.params;
  const [brand, products] = await Promise.all([
    getBrandBySlug(slug),
    getProductsByBrand(slug),
  ]);

  if (!brand) notFound();

  const allBrands = await getBrands();
  const otherBrands = allBrands.filter((b) => b.slug !== slug).slice(0, 12);

  const stat = brandStat(brand, products);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${brand.name}のメンズコスメ一覧`,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://oreno-cosme.com/products/${p.slug}`,
      name: p.name,
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: "https://oreno-cosme.com" },
      { "@type": "ListItem", position: 2, name: "ブランド一覧", item: "https://oreno-cosme.com/brands" },
      { "@type": "ListItem", position: 3, name: brand.name, item: `https://oreno-cosme.com/brands/${brand.slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="text-xs text-foreground-muted flex items-center gap-1 flex-wrap">
          <Link href="/" className="hover:text-foreground transition-colors">トップ</Link>
          <span>/</span>
          <Link href="/brands" className="hover:text-foreground transition-colors">ブランド一覧</Link>
          <span>/</span>
          <span className="text-foreground">{brand.name}</span>
        </nav>
      </div>

      <section className="bg-background-secondary py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shrink-0 border border-border">
              <span className="text-lg font-bold text-foreground-muted">
                {brand.name.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                {brand.name}の口コミ・評判
              </h1>
              <p className="text-sm text-foreground-muted mt-1">
                メンズコスメ{products.length}商品を掲載
              </p>
            </div>
          </div>

          <p className="text-sm text-foreground-muted leading-relaxed max-w-3xl">
            {brand.description
              ? brand.description
              : `${brand.name}のメンズコスメを紹介します。`}
            {products.length > 0 && (
              <>
                {" "}
                当サイトでは{brand.name}の{products.length}商品を掲載し、Amazon・楽天の口コミをAIが分析してメリット・デメリットを要約しています。
              </>
            )}
          </p>

          {products.length > 0 && (
            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl text-sm">
              <div>
                <dt className="text-xs text-foreground-muted">価格帯</dt>
                <dd className="font-bold text-foreground mt-0.5">{priceRange(stat)}</dd>
              </div>
              <div>
                <dt className="text-xs text-foreground-muted">平均評価（Amazon・楽天）</dt>
                <dd className="font-bold text-foreground mt-0.5">
                  {stat.rating != null
                    ? `★${stat.rating.toFixed(1)}（${stat.reviews.toLocaleString()}件）`
                    : "口コミが少ないため集計なし"}
                </dd>
              </div>
              {stat.top && (
                <div>
                  <dt className="text-xs text-foreground-muted">
                    {stat.reviews > 0 ? "口コミが多い商品" : "掲載商品"}
                  </dt>
                  <dd className="font-bold text-foreground mt-0.5">
                    <Link href={`/products/${stat.top.slug}`} className="underline underline-offset-2 hover:text-foreground-muted">
                      {stat.top.name}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          )}

          {brand.official_url && (
            <a
              href={brand.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 text-xs text-foreground-muted hover:text-foreground transition-colors"
            >
              {brand.name} 公式サイト →
            </a>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-foreground mb-6">
            {brand.name}のメンズコスメ一覧
          </h2>

          {products.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-foreground-muted">現在準備中です</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* 他ブランド導線 */}
          <nav className="mt-12 pt-8 border-t border-border">
            <h2 className="text-sm font-bold text-foreground mb-3">他のメンズコスメブランド</h2>
            <div className="flex flex-wrap gap-3">
              {otherBrands.map((b) => (
                <Link
                  key={b.slug}
                  href={`/brands/${b.slug}`}
                  className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
                >
                  {b.name}
                </Link>
              ))}
              <Link
                href="/brands"
                className="text-sm px-4 py-2 border border-border rounded-full text-foreground-muted hover:border-foreground hover:text-foreground transition-colors"
              >
                すべてのブランドを見る →
              </Link>
            </div>
          </nav>
        </div>
      </section>
    </>
  );
}
