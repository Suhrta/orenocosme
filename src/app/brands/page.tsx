import type { Metadata } from "next";
import Link from "next/link";
import { BrandPicks } from "@/components/BrandPicks";
import { BrandTable } from "@/components/BrandTable";
import { BRAND_TIERS, brandStat } from "@/lib/brandStats";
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
      <section className="bg-background-secondary py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            メンズコスメ ブランド一覧【全{brands.length}ブランド】
          </h1>
          <p className="text-sm text-foreground-muted leading-relaxed max-w-3xl">
            バルクオム・NULL・ORBIS
            Mr.・無印良品・資生堂など、人気メンズコスメブランド{brands.length}社の特徴・価格帯・口コミ評価をまとめました。男性化粧品をどのブランドから選べばいいか迷ったら、まず目的別のおすすめから見てください。
          </p>
        </div>
      </section>

      <section className="pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-foreground mb-1">
            目的別｜最初に見たいメンズコスメブランド
          </h2>
          <p className="text-xs text-foreground-muted leading-relaxed mb-4">
            価格・口コミの評価と件数・商品のそろい方をもとに、編集部が目的ごとに1ブランドずつ選びました。
          </p>
          <BrandPicks products={products} />
        </div>
      </section>

      <section className="pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-foreground mb-1">
            価格帯・口コミ評価で比較
          </h2>
          <p className="text-xs text-foreground-muted leading-relaxed mb-4">
            当サイトに掲載している商品の価格と、Amazon・楽天の口コミをブランドごとに集計しています。平均評価は口コミ件数で重み付けし、合計10件未満のブランドは「—」としています。
          </p>
          <BrandTable rows={stats.filter((s) => s.count > 0)} />
          <p className="text-sm mt-4">
            <Link
              href="/articles/mens-depacos-brand-guide"
              className="text-foreground underline underline-offset-2 hover:text-foreground-muted"
            >
              デパコスブランドの選び方・予算別のおすすめを見る
            </Link>
          </p>
        </div>
      </section>

      <section className="pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-foreground mb-4">価格帯別のブランド一覧</h2>
          <dl className="border border-border rounded-lg divide-y divide-border">
            {BRAND_TIERS.map((t) => (
              <div key={t.key} className="p-4 sm:flex sm:gap-6">
                <dt className="text-sm font-bold text-foreground sm:w-56 shrink-0 mb-2 sm:mb-0">{t.label}</dt>
                <dd className="flex flex-wrap gap-x-4 gap-y-2">
                  {stats
                    .filter((s) => s.tier === t.key)
                    .map((s) => (
                      <Link
                        key={s.slug}
                        href={`/brands/${s.slug}`}
                        className="text-sm text-foreground underline underline-offset-2 hover:no-underline"
                      >
                        {s.name}
                      </Link>
                    ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-foreground mb-6">各ブランドの特徴</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {brands.map((brand) => {
              const count = counts.get(brand.slug) ?? 0;
              return (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  className="group flex flex-col bg-white border border-border rounded-lg p-6 hover:shadow-lg hover:border-foreground/30 transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-background-secondary rounded-lg flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-foreground-muted">
                        {brand.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-foreground group-hover:text-foreground-muted transition-colors">
                        {brand.name}
                      </h3>
                      {count > 0 && (
                        <p className="text-xs text-foreground-muted mt-0.5">
                          {count}商品を掲載
                        </p>
                      )}
                    </div>
                  </div>
                  {brand.description && (
                    <p className="text-sm text-foreground-muted leading-relaxed mb-4 line-clamp-3">
                      {brand.description}
                    </p>
                  )}
                  <span className="mt-auto text-sm font-medium text-foreground flex items-center gap-1">
                    口コミ・商品を見る
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
