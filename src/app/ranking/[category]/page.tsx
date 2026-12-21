import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getRankedProducts } from "@/lib/data";
import { effectiveRating } from "@/lib/types";
import { SKIN_TYPES, SKIN_TYPE_KEYS, tagInfo } from "@/lib/tags";
import { formatDate, parseVolume, unitPrice } from "@/lib/format";
import { RankingCard } from "@/components/RankingCard";
import { ComparisonTable, type ComparisonRow } from "@/components/ComparisonTable";

export const revalidate = 3600;

const RANKING_LIMIT = 10;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

async function findCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata(
  props: PageProps<"/ranking/[category]">
): Promise<Metadata> {
  const { category: slug } = await props.params;
  const category = await findCategory(slug);
  if (!category) return {};
  // 掲載数が10件に満たないカテゴリでは、実際の件数を名乗る
  const topCount = Math.min((await getRankedProducts(slug)).length, RANKING_LIMIT);
  const title = `${category.name}のおすすめランキング【2026年最新】メンズコスメ人気${category.name}${topCount > 0 ? `TOP${topCount}` : ""}`;
  const description = `メンズ${category.name}の人気ランキング。Amazon・楽天の口コミ評価が高い順に厳選。AIが分析したメリット・デメリット・価格・評価を比較して、本当に評価の高い${category.name}が見つかります。`;
  return {
    title,
    description,
    alternates: { canonical: `https://oreno-cosme.com/ranking/${category.slug}` },
  };
}

export default async function CategoryRankingPage(
  props: PageProps<"/ranking/[category]">
) {
  const { category: slug } = await props.params;
  const [category, products] = await Promise.all([
    findCategory(slug),
    getRankedProducts(slug),
  ]);

  if (!category) notFound();

  const allCategories = await getCategories();
  const otherCategories = allCategories.filter((c) => c.slug !== slug);

  const topProducts = products.slice(0, RANKING_LIMIT);

  const rows: ComparisonRow[] = products.map((p, i) => {
    const { rating, count } = effectiveRating(p);
    const v = parseVolume(p.volume);
    return {
      rank: i + 1,
      slug: p.slug,
      name: p.name,
      brand: p.brands?.name ?? null,
      price: p.price,
      unitPrice: unitPrice(p.price, p.volume),
      unitPriceValue: v && p.price != null ? p.price / v.amount : null,
      rating,
      count,
      skinTypes: p.skin_types ?? [],
      suited: [...(p.skin_types ?? []), ...(p.concerns ?? [])]
        .map((k) => tagInfo(k)?.short)
        .filter((x): x is string => Boolean(x))
        .slice(0, 3),
    };
  });
  // 絞り込みの選択肢は、このカテゴリに該当商品がある肌質だけ
  const skinOptions = SKIN_TYPE_KEYS.filter((k) => products.some((p) => p.skin_types?.includes(k))).map(
    (k) => ({ key: k, label: SKIN_TYPES[k].short })
  );
  const lastUpdated = formatDate(
    products.map((p) => p.updated_at ?? "").sort().at(-1) || null
  );

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${category.name}のおすすめランキング`,
    numberOfItems: topProducts.length,
    itemListElement: topProducts.map((p, i) => ({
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
      { "@type": "ListItem", position: 2, name: "ランキング", item: "https://oreno-cosme.com/ranking" },
      { "@type": "ListItem", position: 3, name: category.name, item: `https://oreno-cosme.com/ranking/${category.slug}` },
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
          <Link href="/ranking" className="hover:text-foreground transition-colors">ランキング</Link>
          <span>/</span>
          <span className="text-foreground">{category.name}</span>
        </nav>
      </div>

      <section className="bg-background-secondary py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 font-brush">
            {category.name}のおすすめランキング【2026年】
          </h1>
          <p className="text-sm text-foreground-muted">Amazon・楽天の口コミ評価が高い順</p>
          {lastUpdated && (
            <p className="text-xs text-foreground-muted mt-1">価格・評価の最終更新: {lastUpdated}</p>
          )}
        </div>
      </section>

      <section className="py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* カテゴリ切り替え */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 md:mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            <Link
              href="/ranking"
              className="shrink-0 px-4 py-2 text-sm rounded-full border bg-white text-foreground-muted border-border hover:border-foreground hover:text-foreground transition-colors"
            >
              全体
            </Link>
            {allCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/ranking/${cat.slug}`}
                className={`shrink-0 px-4 py-2 text-sm rounded-full border transition-colors ${
                  cat.slug === slug
                    ? "bg-foreground text-white border-foreground font-medium"
                    : "bg-white text-foreground-muted border-border hover:border-foreground hover:text-foreground"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-foreground-muted">データ集計中です</p>
            </div>
          ) : (
            <>
            <ol className="space-y-3 md:space-y-4">
              {topProducts.map((product, index) => (
                <RankingCard key={product.id} product={product} rank={index + 1} placement="ranking_category" />
              ))}
            </ol>
            <section aria-labelledby="compare-table" className="mt-12">
              <h2 id="compare-table" className="text-lg font-bold text-foreground mb-3">
                {category.name}の比較表（全{products.length}件）
              </h2>
              <ComparisonTable rows={rows} skinOptions={skinOptions} />
              <p className="text-[11px] text-foreground-muted mt-2">
                ※ 価格は参考価格です。「容量あたり」は参考価格を内容量で割った目安です。
              </p>
            </section>
            </>
          )}

          {/* 他カテゴリ導線 */}
          <nav className="mt-12 pt-8 border-t border-border">
            <h2 className="text-sm font-bold text-foreground mb-3">他のカテゴリのランキング</h2>
            <div className="flex flex-wrap gap-3">
              {otherCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/ranking/${cat.slug}`}
                  className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors"
                >
                  {cat.name}ランキング →
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </section>
    </>
  );
}
