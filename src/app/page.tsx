import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts, getRankedProducts } from "@/lib/data";
import { giftHeroSlugs, resolveGiftItems } from "@/lib/gift";
import { effectiveRating, type ProductWithRelations } from "@/lib/types";

export const revalidate = 3600;

export const metadata: Metadata = {
  description:
    "メンズコスメの口コミをAIが徹底分析。洗顔・化粧水・乳液・オールインワンの本当の評判がわかる。ランキング・肌診断も無料。",
  alternates: { canonical: "/" },
  openGraph: {
    title: "オレのコスメ｜メンズコスメの口コミ分析・おすすめ比較【2026年】",
  },
};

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

// トップの3枠の条件。どこでも買える低価格の定番ではなく、少し良い商品を見せる。
// 条件は画面にも表示しているので、変えると表示も変わる。
const PICK_MIN_PRICE = 3000;
const PICK_MIN_REVIEWS = 100;
// 男女兼用のブランド。DB に区別が無いためここで持つ。兼用ブランドを DB に追加したらここにも足す。
const UNISEX_BRAND_SLUGS = new Set([
  "aesop",
  "cosrx",
  "curel",
  "doctor-ci-labo",
  "fancl",
  "kiehls",
  "muji",
  "proactiv",
  "yunth",
]);

/** 評価順の商品から、条件を満たすものを1ブランド1点で3つ選ぶ */
function pickTop3(ranked: ProductWithRelations[]): ProductWithRelations[] {
  const brands = new Set<number>();
  return ranked
    .filter((p) => {
      if ((p.price ?? 0) < PICK_MIN_PRICE || (effectiveRating(p).count ?? 0) < PICK_MIN_REVIEWS) return false;
      if (!p.brands || UNISEX_BRAND_SLUGS.has(p.brands.slug) || brands.has(p.brand_id)) return false;
      brands.add(p.brand_id);
      return true;
    })
    .slice(0, 3);
}

// トップは「ランキング」か「診断」へ送るための入口。要素を増やさず、上から順に一本道で誘導する。
export default async function Home() {
  const [rankedProducts, categories, allProducts] = await Promise.all([
    getRankedProducts(),
    getCategories(),
    getProducts(),
  ]);
  const top3 = pickTop3(rankedProducts);
  const giftProducts = resolveGiftItems(allProducts)
    .map((item) => item.product)
    .filter((p) => giftHeroSlugs.includes(p.slug) && p.image_url);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. 2択 */}
      <section className="relative overflow-hidden bg-background-secondary">
        <Image src="/images/hero-bg.png" alt="" fill preload sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-white/60 md:bg-white/20" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 md:py-14">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-tight font-brush">
            俺の肌に、
            <br />
            俺のコスメ。
          </h1>
          <div className="mt-5 md:mt-8 grid gap-3 md:max-w-md">
            <Link
              href="/ranking"
              className="flex items-center justify-between px-5 py-4 bg-foreground text-white text-lg font-bold rounded-lg hover:bg-foreground/90 transition-colors"
            >
              ランキングを見る
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/diagnosis"
              className="flex items-center justify-between px-5 py-4 bg-white border border-foreground text-foreground text-lg font-bold rounded-lg hover:bg-background-secondary transition-colors"
            >
              6問で肌診断（無料）
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. TOP3 */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-14">
        <h2 className="text-2xl font-bold text-foreground font-brush">ちょっといいメンズコスメTOP3</h2>
        <p className="mt-1 text-xs text-foreground-muted">
          メンズブランド・{PICK_MIN_PRICE.toLocaleString()}円以上・口コミ{PICK_MIN_REVIEWS}件以上を評価順に（1ブランド1点）
        </p>
        <ol className="mt-4 md:mt-6 grid md:grid-cols-3 gap-3 md:gap-5">
          {top3.map((product, i) => {
            const { rating, count } = effectiveRating(product);
            return (
              <li key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  className="relative h-full flex md:flex-col items-center md:items-stretch gap-4 p-3 md:p-5 bg-white border border-border rounded-lg hover:shadow-md transition-shadow"
                >
                  <span className="absolute z-10 top-2 left-2 w-8 h-8 flex items-center justify-center rounded-full bg-foreground text-white text-sm font-bold">
                    {i + 1}
                  </span>
                  <div className="relative shrink-0 w-28 h-28 md:w-full md:h-52">
                    {product.image_url && (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 112px, 300px"
                        className="object-contain p-2"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-foreground-muted">{product.brands?.name}</p>
                    <h3 className="text-base font-bold text-foreground leading-snug line-clamp-2">{product.name}</h3>
                    <p className="mt-1 text-sm text-foreground">
                      <span className="font-bold">★{rating}</span>
                      {count != null && (
                        <span className="ml-1 text-xs text-foreground-muted">{count.toLocaleString()}件</span>
                      )}
                    </p>
                    {product.price != null && (
                      <p className="text-base font-bold text-foreground">&yen;{product.price.toLocaleString()}</p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
        <Link
          href="/ranking"
          className="mt-4 md:mt-6 flex items-center justify-center py-4 border border-foreground text-foreground font-bold rounded-lg hover:bg-foreground hover:text-white transition-colors"
        >
          全ランキングを見る
        </Link>
      </section>

      {/* 3. ギフト（贈る人向けの入口） */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
        <Link
          href="/gift"
          className="group flex items-center justify-between gap-4 md:gap-10 rounded-lg bg-[#F1E9DF] px-5 md:px-12 py-6 md:py-8 hover:bg-[#EADFD1] transition-colors"
        >
          <div className="shrink-0">
            <h2 className="text-xl md:text-3xl font-bold text-foreground leading-snug font-brush">
              彼氏・夫への
              <br />
              プレゼントに
            </h2>
            <span className="mt-4 inline-flex items-center gap-2 px-4 md:px-6 py-3 bg-foreground text-white text-sm md:text-base font-bold rounded-lg whitespace-nowrap">
              ギフトを選ぶ
              <span aria-hidden="true">→</span>
            </span>
          </div>
          <div className="shrink-0 flex gap-2 md:gap-6">
            {giftProducts.map((p) => (
              <div key={p.slug} className="relative w-10 min-[360px]:w-12 md:w-24 h-32 md:h-48 max-[359px]:last:hidden">
                <Image
                  src={p.image_url!}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 96px, 192px"
                  className="object-contain mix-blend-multiply"
                />
              </div>
            ))}
          </div>
        </Link>
      </section>

      {/* 4. カテゴリ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <h2 className="text-2xl font-bold text-foreground font-brush">欲しいものが決まってる</h2>
        <div className="mt-4 md:mt-6 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/ranking/${cat.slug}`}
              className="flex items-center justify-between px-4 py-4 bg-background-secondary text-foreground text-sm md:text-base font-bold rounded-lg hover:bg-foreground hover:text-white transition-colors"
            >
              {categoryShortNames[cat.slug] ?? cat.name}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. 診断 */}
      <section className="bg-foreground text-white text-center px-4 py-10 md:py-14">
        <h2 className="text-2xl md:text-3xl font-bold font-brush">まだ迷う？</h2>
        <Link
          href="/diagnosis"
          className="mt-5 inline-flex items-center justify-center w-full max-w-sm py-4 bg-white text-foreground text-lg font-bold rounded-lg hover:bg-white/90 transition-colors"
        >
          6問で肌診断（無料）
        </Link>
      </section>
    </>
  );
}
