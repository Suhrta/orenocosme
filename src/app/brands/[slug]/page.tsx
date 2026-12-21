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

      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <nav className="mb-5 text-xs text-white/70">
            <Link href="/" className="hover:text-white">トップ</Link>
            <span className="mx-1.5">/</span>
            <Link href="/brands" className="hover:text-white">ブランド一覧</Link>
          </nav>
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">{brand.name}の<br />口コミ・評判</h1>
          {products.length > 0 && (
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="text-xs text-white/70">価格帯</dt>
                <dd className="mt-0.5 text-lg font-black">{priceRange(stat)}</dd>
              </div>
              {stat.rating != null && (
                <div>
                  <dt className="text-xs text-white/70">平均評価（Amazon・楽天）</dt>
                  <dd className="mt-0.5 text-lg font-black">
                    ★{stat.rating.toFixed(1)}
                    <span className="ml-1 text-[13px] font-normal text-white/70">{stat.reviews.toLocaleString()}件</span>
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </section>

      <section className="py-8 md:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-4">
            商品一覧（{products.length}点）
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

          {(brand.description || brand.official_url) && (
            <div className="mt-12 bg-mist rounded-lg p-5">
              <h2 className="text-base font-black text-navy">{brand.name}について</h2>
              {brand.description && <p className="mt-2 text-sm text-navy leading-relaxed">{brand.description}</p>}
              {brand.official_url && (
                <a
                  href={brand.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-[13px] font-bold text-navy underline underline-offset-4"
                >
                  公式サイト
                </a>
              )}
            </div>
          )}

          {/* 他ブランド導線 */}
          <nav className="mt-12 pt-8 border-t border-border">
            <h2 className="text-sm font-black text-navy mb-3">他のメンズコスメブランド</h2>
            <div className="flex flex-wrap gap-3">
              {otherBrands.map((b) => (
                <Link
                  key={b.slug}
                  href={`/brands/${b.slug}`}
                  className="text-sm px-4 py-2 border border-border rounded-full text-navy hover:border-navy transition-colors"
                >
                  {b.name}
                </Link>
              ))}
              <Link
                href="/brands"
                className="text-sm px-4 py-2 border border-border rounded-full text-foreground-muted hover:border-navy hover:text-navy transition-colors"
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
