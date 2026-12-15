import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  getCategories,
  getReviewedProducts,
  getRankedProducts,
  getBrands,
  getBrandProductCounts,
  getArticles,
} from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { features } from "@/lib/features";
import { CONCERNS, CONCERN_KEYS, SKIN_TYPES, SKIN_TYPE_KEYS } from "@/lib/tags";
import { PhoneMockup } from "@/components/PhoneMockup";
import { AIReviewCarousel } from "@/components/AIReviewCarousel";

export const revalidate = 3600;

export const metadata: Metadata = {
  description:
    "メンズコスメの口コミをAIが徹底分析。洗顔・化粧水・乳液・オールインワンの本当の評判がわかる。ランキング・肌診断も無料。",
  alternates: { canonical: "/" },
  openGraph: {
    title: "オレのコスメ｜メンズコスメの口コミ分析・おすすめ比較【2026年】",
  },
};

// GA4で閲覧数の多い記事（2026-11-16〜12-13）。新着より前に出す。
const POPULAR_ARTICLE_SLUGS = [
  "mens-whitening-lotion-ranking",
  "mens-pore-care-toner-ranking",
  "mens-aging-care-lotion-ranking",
  "mens-depacos-brand-guide",
];

const categoryShortNames: Record<string, string> = {
  "face-wash": "洗顔",
  toner: "化粧水",
  emulsion: "乳液",
  "all-in-one": "オールインワン",
  "bb-cream": "BBクリーム",
  sunscreen: "日焼け止め",
  serum: "美容液",
  "moisturizing-cream": "保湿クリーム",
};

const articleCategoryLabels: Record<string, string> = {
  beginner: "初心者向け",
  skincare: "スキンケア",
  makeup: "メイク",
  age: "年代別",
  comparison: "比較",
  seasonal: "季節",
};

function SectionHeading({ title, href, linkLabel = "すべて見る" }: { title: string; href: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-brush">{title}</h2>
        <div className="w-10 h-[3px] bg-foreground mt-2" />
      </div>
      <Link
        href={href}
        className="text-sm text-foreground-muted hover:text-foreground flex items-center gap-1 transition-colors"
      >
        {linkLabel}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "オレのコスメ",
  url: "https://oreno-cosme.com",
  description:
    "メンズコスメ選びに迷ったら、ここ。AIレビュー分析×商品データベースで、あなたに合ったメンズコスメが見つかる。",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://oreno-cosme.com/products?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default async function Home() {
  const [rankedProducts, categories, reviewedProducts, brands, brandCounts, articles] =
    await Promise.all([
      getRankedProducts(),
      getCategories(),
      getReviewedProducts(5),
      getBrands(),
      getBrandProductCounts(),
      getArticles(),
    ]);

  const products = rankedProducts.slice(0, 8);

  const topBrands = [...brands]
    .filter((b) => (brandCounts[b.id] ?? 0) > 0)
    .sort((a, b) => (brandCounts[b.id] ?? 0) - (brandCounts[a.id] ?? 0))
    .slice(0, 8);

  const popularArticles = POPULAR_ARTICLE_SLUGS.map((slug) =>
    articles.find((a) => a.slug === slug)
  ).filter((a): a is NonNullable<typeof a> => a != null);
  const latestArticles = articles
    .filter((a) => !POPULAR_ARTICLE_SLUGS.includes(a.slug))
    .slice(0, 6 - Math.min(popularArticles.length, 3));
  const homeArticles = [...popularArticles.slice(0, 3), ...latestArticles];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-lg bg-background-secondary">
            <Image
              src="/images/hero-bg.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-white/50 md:bg-transparent" />
            <div className="relative min-h-[320px] md:min-h-[440px] lg:min-h-[500px] flex items-center">
              <div className="px-6 md:px-12 py-10 md:py-16 w-full">
                <div className="max-w-md md:max-w-lg">
              <h1 className="animate-fade-in-up text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-4 font-brush">
                俺の肌に、
                <br />
                俺のコスメ。
              </h1>
              <p className="animate-fade-in-up-delay-1 text-base md:text-lg text-foreground-muted mb-6 leading-relaxed">
                メンズコスメの口コミ・レビュー・ランキングから
                <br className="hidden sm:block" />
                あなたに合ったアイテムが見つかる。
              </p>
              <div className="animate-fade-in-up-delay-2">
                <p className="text-xs font-medium text-foreground mb-2">カテゴリ別ランキング</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/ranking/${cat.slug}`}
                      className="text-xs md:text-sm px-3 py-1.5 bg-white/90 border border-foreground/20 rounded-full text-foreground hover:bg-foreground hover:text-white transition-colors"
                    >
                      {categoryShortNames[cat.slug] ?? cat.name}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/brands"
                    className="inline-flex items-center px-6 py-3 bg-foreground text-white text-sm font-medium rounded hover:bg-foreground/90 transition-colors"
                  >
                    ブランドから探す
                  </Link>
                  <Link
                    href="/diagnosis"
                    className="inline-flex items-center px-6 py-3 bg-white/90 border border-foreground text-foreground text-sm font-medium rounded hover:bg-foreground hover:text-white transition-colors"
                  >
                    無料AI肌診断
                  </Link>
                </div>
              </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title="特集" href="/features" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {features.map((f) => (
              <Link
                key={f.slug}
                href={`/features/${f.slug}`}
                className="relative flex flex-col gap-2 bg-background-secondary rounded-lg p-4 hover:bg-foreground hover:text-white transition-colors group"
              >
                {f.badge && (
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 bg-foreground text-white rounded group-hover:bg-white group-hover:text-foreground">
                    {f.badge}
                  </span>
                )}
                <span className={`text-sm font-bold leading-snug ${f.badge ? "pr-12" : ""}`}>{f.shortTitle}</span>
                <span className="text-xs text-foreground-muted group-hover:text-white/80 line-clamp-2">{f.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Skin type / concern */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title="肌質・悩みから探す" href="/concerns" />
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {SKIN_TYPE_KEYS.map((k) => (
                <Link key={k} href={`/concerns/${k}`} className="text-sm px-4 py-2 bg-foreground text-white rounded-full hover:bg-foreground/80 transition-colors">
                  {SKIN_TYPES[k].label}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {CONCERN_KEYS.map((k) => (
                <Link key={k} href={`/concerns/${k}`} className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground transition-colors">
                  {CONCERNS[k].label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Brands */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title="人気ブランドから探す" href="/brands" linkLabel={`全${brands.length}ブランド`} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {topBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="group flex items-center gap-3 bg-white border border-border rounded-lg p-3 md:p-4 hover:shadow-md hover:border-foreground/30 transition-all"
              >
                <div className="w-10 h-10 bg-background-secondary rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-foreground-muted">{brand.name.charAt(0)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate group-hover:text-foreground-muted transition-colors">
                    {brand.name}
                  </p>
                  <p className="text-xs text-foreground-muted">{brandCounts[brand.id]}商品の口コミ</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="bg-background-secondary py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground font-brush">
                口コミ評価の高いメンズコスメ
              </h2>
              <div className="w-10 h-[3px] bg-foreground mt-2" />
            </div>
            <Link
              href="/ranking"
              className="text-sm text-foreground-muted hover:text-foreground flex items-center gap-1 transition-colors"
            >
              すべて見る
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
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      {homeArticles.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading title="よく読まれている記事" href="/articles" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {homeArticles.map((article, i) => (
                <Link
                  key={article.slug}
                  href={`/articles/${article.slug}`}
                  className="block border border-border rounded-lg p-5 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center gap-2 mb-2">
                    {i < Math.min(popularArticles.length, 3) ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-foreground text-white rounded">人気</span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 border border-foreground text-foreground rounded">新着</span>
                    )}
                    {article.category && (
                      <span className="text-[10px] text-foreground-muted">
                        {articleCategoryLabels[article.category] ?? article.category}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-foreground leading-relaxed line-clamp-3">{article.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* AI Skin Diagnosis CTA */}
      <section className="bg-background-secondary py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-4 items-center">
            <div className="text-center md:text-left md:justify-self-end">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground font-brush">
                  AI肌診断
                </h2>
                <span className="text-xs font-medium px-3 py-1 bg-foreground text-white rounded-full">
                  無料
                </span>
              </div>
              <p className="text-sm md:text-base text-foreground-muted leading-relaxed mb-6">
                簡単な質問に答えるだけで、
                <br />
                あなたの肌質や肌の状態をAIが分析。
                <br />
                おすすめのケアやアイテムもご提案します。
              </p>
              <Link
                href="/diagnosis"
                className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-white font-medium rounded hover:bg-foreground/90 transition-colors"
              >
                診断をはじめる
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="flex justify-center">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* AI Review Sample */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-2 font-brush">
              AIレビュー分析
            </h2>
            <div className="w-10 h-[3px] bg-foreground mx-auto mb-3" />
            <p className="text-sm text-foreground-muted">
              AIが口コミのメリデメを分析
            </p>
          </div>
          <AIReviewCarousel products={reviewedProducts} />
        </div>
      </section>

      {/* About: メンズコスメの口コミ分析 */}
      <section className="bg-background-secondary py-12 md:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-2 font-brush text-center">
            メンズコスメの口コミを、AIが徹底分析
          </h2>
          <div className="w-10 h-[3px] bg-foreground mx-auto mb-6" />
          <div className="space-y-4 text-sm md:text-base text-foreground-muted leading-relaxed">
            <p>
              「オレのコスメ」は、メンズコスメの<strong className="text-foreground font-medium">口コミ・評判</strong>をAIが分析してまとめる、男性のためのコスメ比較サイトです。
              Amazon・楽天に投稿された実際の口コミを収集し、AIが<strong className="text-foreground font-medium">メリット・デメリット</strong>を要約。
              「本当に保湿されるのか」「ベタつかないか」「コスパは良いか」といった、購入前に知りたいリアルな評価がひと目でわかります。
            </p>
            <p>
              洗顔・化粧水・乳液・オールインワン・美容液・BBクリーム・日焼け止めなど、カテゴリ別に人気メンズコスメをランキング。
              口コミ評価とレビュー件数をもとに、多くの男性から支持されているアイテムだけを厳選しています。
              バルクオム・NULL・ORBIS Mr.・無印良品・資生堂など、
              <Link href="/brands" className="text-foreground underline underline-offset-2 hover:no-underline">
                人気ブランドの特徴や口コミ
              </Link>
              も比較できます。
            </p>
            <p>
              自分の肌質や悩みに合うアイテムがわからない方は、無料の
              <Link href="/diagnosis" className="text-foreground underline underline-offset-2 hover:no-underline">
                AI肌診断
              </Link>
              がおすすめ。簡単な質問に答えるだけで、あなたに合ったメンズコスメとスキンケア方法をAIが提案します。
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link
              href="/ranking"
              className="text-sm px-5 py-2.5 bg-foreground text-white font-medium rounded hover:bg-foreground/90 transition-colors"
            >
              ランキングを見る
            </Link>
            <Link
              href="/brands"
              className="text-sm px-5 py-2.5 border border-foreground text-foreground font-medium rounded hover:bg-foreground hover:text-white transition-colors"
            >
              ブランドから探す
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 md:py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center gap-12 md:gap-20">
            <div className="flex items-center gap-3 text-foreground">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <path d="M8 10h8M8 14h4" />
              </svg>
              <div>
                <p className="text-sm font-bold">AI分析</p>
                <p className="text-xs text-foreground-muted">数千件の口コミをAIが分析</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-foreground">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              <div>
                <p className="text-sm font-bold">毎月更新</p>
                <p className="text-xs text-foreground-muted">商品情報を定期的にアップデート</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
