import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTiles } from "@/components/CategoryTiles";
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

  // 総合は同じブランドが並ばないよう、1ブランドにつき評価が最も高い1点だけにする
  const eligible = ranked.filter((p) => isMens(p) && (effectiveRating(p).count ?? 0) >= OVERALL_MIN_REVIEWS);
  const products = (
    categorySlug
      ? ranked
      : eligible.filter((p, i) => eligible.findIndex((q) => q.brand_id === p.brand_id) === i)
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
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <h1 className="font-black leading-tight">
            <span className="block text-base md:text-xl">メンズコスメ</span>
            <span className="text-[28px] min-[360px]:text-[32px] md:text-5xl">おすすめランキング</span>
            <span className="block mt-1 -ml-2 text-base md:text-xl">【2026年】</span>
          </h1>
          <p className="mt-3 text-[13px] text-white/70">
            {categorySlug
              ? "Amazon・楽天の口コミ評価が高い順"
              : `メンズブランド・口コミ${OVERALL_MIN_REVIEWS}件以上の評価順（1ブランド1点）`}
          </p>
        </div>
      </section>

      <section className="py-6 md:py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 md:mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab) => (
              <Link
                key={tab.slug ?? "all"}
                href={tab.slug ? `/ranking/${tab.slug}` : "/ranking"}
                className={`shrink-0 px-4 py-2 text-sm rounded-full border transition-colors ${
                  categorySlug === tab.slug
                    ? "bg-navy text-white border-navy font-bold"
                    : "bg-white text-navy border-border hover:border-navy"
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

          <h2 className="mt-14 text-xl font-black text-navy">種類で選ぶ</h2>
          <CategoryTiles />
          <Link
            href="/diagnosis"
            className="mt-10 flex items-center justify-center py-5 border-2 border-navy text-navy text-base md:text-xl font-black rounded-lg hover:bg-navy hover:text-white transition-colors"
          >
            迷ったら、6問で肌診断（無料）
          </Link>
        </div>
      </section>
    </>
  );
}
