import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, getBrandProductCounts } from "@/lib/data";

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
  const [brands, counts] = await Promise.all([
    getBrands(),
    getBrandProductCounts(),
  ]);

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
            Mr.・無印良品・資生堂など、人気メンズコスメブランド{brands.length}社の特徴・価格帯・商品ラインナップをまとめました。各ブランドの口コミ評価はAIが分析し、メリット・デメリットを要約。自分の肌質や悩みに合うブランドを見つけてください。
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {brands.map((brand) => {
              const count = counts[brand.id] ?? 0;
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
                      <h2 className="text-base font-bold text-foreground group-hover:text-foreground-muted transition-colors">
                        {brand.name}
                      </h2>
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
