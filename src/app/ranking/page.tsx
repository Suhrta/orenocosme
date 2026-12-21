import type { Metadata } from "next";
import Link from "next/link";
import { RankingCard } from "@/components/RankingCard";
import { isMens } from "@/lib/brands";
import { getCategories, getRankedProducts } from "@/lib/data";
import { effectiveRating } from "@/lib/types";

export const revalidate = 3600;

// 総合ランキングの条件。画面にも表示している。
const RANKING_LIMIT = 10;
const OVERALL_MIN_REVIEWS = 100;

export async function generateMetadata(
  props: PageProps<"/ranking">
): Promise<Metadata> {
  const sp = await props.searchParams;
  const category = typeof sp.category === "string" ? sp.category : null;
  return {
    title:
      "メンズコスメおすすめランキング【2026年最新】洗顔・化粧水・乳液TOP10",
    description:
      "Amazon・楽天の口コミをAIが分析して決定したメンズコスメランキング。洗顔料・化粧水・乳液・オールインワンなどカテゴリ別TOP10を毎月更新。本当に評価が高いアイテムだけ厳選。",
    // ?category= の旧URLはカテゴリ別ランキングの実ページに正規化
    alternates: { canonical: category ? `/ranking/${category}` : "/ranking" },
  };
}

export default async function RankingPage(props: PageProps<"/ranking">) {
  const searchParams = await props.searchParams;
  const categorySlug =
    typeof searchParams.category === "string" ? searchParams.category : null;

  const [allCategories, ranked] = await Promise.all([
    getCategories(),
    categorySlug
      ? getRankedProducts(categorySlug)
      : getRankedProducts(),
  ]);

  const products = (
    categorySlug
      ? ranked
      : ranked.filter((p) => isMens(p) && (effectiveRating(p).count ?? 0) >= OVERALL_MIN_REVIEWS)
  ).slice(0, RANKING_LIMIT);

  const tabs = [
    { label: "全体", slug: null },
    ...allCategories.map((cat) => ({ label: cat.name, slug: cat.slug })),
  ];

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "メンズコスメ おすすめランキング",
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://oreno-cosme.com/products/${p.slug}`,
      name: p.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <section className="bg-background-secondary py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 font-brush">
            メンズコスメ おすすめランキング【2026年】
          </h1>
          <p className="text-sm text-foreground-muted">
            {categorySlug
              ? "Amazon・楽天の口コミ評価が高い順"
              : `メンズブランド・口コミ${OVERALL_MIN_REVIEWS}件以上を評価順に`}
          </p>
        </div>
      </section>

      <section className="py-6 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 md:mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab) => (
              <Link
                key={tab.slug ?? "all"}
                href={tab.slug ? `/ranking/${tab.slug}` : "/ranking"}
                className={`shrink-0 px-4 py-2 text-sm rounded-full border transition-colors ${
                  categorySlug === tab.slug
                    ? "bg-foreground text-white border-foreground font-medium"
                    : "bg-white text-foreground-muted border-border hover:border-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-foreground-muted">
                データ集計中です
              </p>
            </div>
          ) : (
            <ol className="space-y-3 md:space-y-4">
              {products.map((product, index) => (
                <RankingCard key={product.id} product={product} rank={index + 1} placement={categorySlug ? "ranking_category" : "ranking"} />
              ))}
            </ol>
          )}

          <h2 className="mt-10 text-xl font-bold text-foreground font-brush">種類で選ぶ</h2>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
            {allCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/ranking/${cat.slug}`}
                className="flex items-center justify-between px-4 py-4 bg-background-secondary text-foreground text-sm font-bold rounded-lg hover:bg-foreground hover:text-white transition-colors"
              >
                {cat.name}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
          <Link
            href="/diagnosis"
            className="mt-4 flex items-center justify-center py-4 border border-foreground text-foreground font-bold rounded-lg hover:bg-foreground hover:text-white transition-colors"
          >
            迷ったら、6問で肌診断（無料）
          </Link>
        </div>
      </section>
    </>
  );
}
