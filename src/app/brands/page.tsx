import type { Metadata } from "next";
import Link from "next/link";
import { BrandPicks } from "@/components/BrandPicks";
import { BrandTable } from "@/components/BrandTable";
import { brandStat } from "@/lib/brandStats";
import { getBrands, getProducts } from "@/lib/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const brands = await getBrands();
  return {
    title: `メンズコスメブランド一覧｜男性化粧品の人気${brands.length}社を比較【2026年】`,
    description: `メンズ化粧品・男性用スキンケアの人気ブランド全${brands.length}社を一覧で紹介。バルクオム、NULL、ORBIS Mr.、無印良品、SHISEIDO MEN、Aesopまで、プチプラからデパコスまでの価格帯・特徴・口コミ評価を比較できます。`,
    alternates: { canonical: "/brands" },
  };
}

export default async function BrandsPage() {
  const [brands, products] = await Promise.all([getBrands(), getProducts()]);
  const stats = brands.map((b) =>
    brandStat(b, products.filter((p) => p.brand_id === b.id))
  );
  const counts = new Map(stats.map((s) => [s.slug, s.count]));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "トップ",
        item: "https://oreno-cosme.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "ブランド一覧",
        item: "https://oreno-cosme.com/brands",
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "メンズコスメブランド一覧",
    numberOfItems: brands.length,
    itemListElement: brands.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://oreno-cosme.com/brands/${b.slug}`,
      name: b.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">メンズコスメ<br />ブランド一覧</h1>
          <p className="mt-3 text-[13px] text-white/70">全{brands.length}ブランド</p>
        </div>
      </section>

      <section className="pt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-1">
            目的で選ぶ
          </h2>
          <p className="text-xs text-foreground-muted mb-4">価格と口コミをもとに編集部が選びました</p>
          <BrandPicks products={products} />
        </div>
      </section>

      <section className="pt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-1">
            価格と口コミで比べる
          </h2>
          <p className="text-xs text-foreground-muted mb-4">Amazon・楽天の口コミを集計。10件未満は「—」</p>
          <BrandTable rows={stats.filter((s) => s.count > 0)} />
          <p className="text-sm mt-4">
            <Link
              href="/articles/mens-depacos-brand-guide"
              className="text-navy underline underline-offset-2 hover:text-foreground-muted"
            >
              デパコスブランドの選び方を見る
            </Link>
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-6">すべてのブランド</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {brands.map((brand) => {
              const count = counts.get(brand.slug) ?? 0;
              return (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  className="block border border-border rounded-lg p-4 hover:border-navy transition-colors"
                >
                  <h3 className="text-base font-black text-navy">
                    {brand.name}
                    {count > 0 && <span className="ml-2 text-xs font-normal text-foreground-muted">{count}商品</span>}
                  </h3>
                  {brand.description && (
                    <p className="mt-1 text-xs text-foreground-muted leading-relaxed line-clamp-2">{brand.description}</p>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
