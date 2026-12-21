import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { isMens } from "@/lib/brands";
import { getCategories, getProducts, getRankedProducts } from "@/lib/data";
import { giftHeroSlugs, resolveGiftItems } from "@/lib/gift";
import { tagInfo } from "@/lib/tags";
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

// 「種類で選ぶ」の写真。宣伝の文字が入っていない商品写真を選んでいる
const categoryImageSlugs: Record<string, string> = {
  "face-wash": "nile-face-wash",
  toner: "dinomen-lotion",
  emulsion: "magnifique-milk",
  "all-in-one": "lissage-men-maintainer",
  "bb-cream": "retouch-bb-cream",
  sunscreen: "lab-series-defense-lotion",
  serum: "labseries-serum",
  "moisturizing-cream": "muji-aging-care-cream",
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

/** 評価順の商品から、条件を満たすものを1ブランド1点で3つ選ぶ */
function pickTop3(ranked: ProductWithRelations[]): ProductWithRelations[] {
  const brands = new Set<number>();
  return ranked
    .filter((p) => {
      if ((p.price ?? 0) < PICK_MIN_PRICE || (effectiveRating(p).count ?? 0) < PICK_MIN_REVIEWS) return false;
      if (!isMens(p) || brands.has(p.brand_id)) return false;
      brands.add(p.brand_id);
      return true;
    })
    .slice(0, 3);
}

/** メインビジュアル。ボトルが倒れて中身が漏れる（1回だけ）。実在の商品を使わないための図形。動きは globals.css の spill-* */
function SpillingBottle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 336 140" className={className} aria-hidden="true">
      {/* 白い見出しが上に載るので、読める濃さの青にする */}
      <g fill="#2c6ca3">
        <path
          className="spill-puddle"
          d="M246 74 C236 60 226 40 206 26 C190 8 160 14 138 4 C112 -8 84 2 60 -4 C30 -12 2 -4 -8 18 C-18 38 -6 52 -12 74 C-18 100 8 116 34 108 C58 100 76 116 104 112 C132 106 150 118 178 110 C206 104 214 92 246 88 Z"
        />
        <rect className="spill-drip" x="36" y="96" width="12" height="38" rx="6" />
        <rect className="spill-drip" x="150" y="98" width="9" height="28" rx="4.5" />
      </g>
      <g className="spill-bottle">
        <rect x="324" y="22" width="12" height="12" fill="#2c6ca3" />
        <rect className="spill-cap" x="317" y="0" width="26" height="28" rx="4" fill="#8fa6bd" />
        <rect x="312" y="28" width="36" height="70" rx="8" fill="#fff" />
        <rect x="319" y="50" width="22" height="2" fill="#0b1f3f" />
        <rect x="319" y="56" width="13" height="2" fill="#0b1f3f" />
      </g>
    </svg>
  );
}

// トップは「ランキング」か「診断」へ送るための入口。要素を増やさず、上から順に一本道で誘導する。
export default async function Home() {
  const [rankedProducts, categories, allProducts] = await Promise.all([
    getRankedProducts(),
    getCategories(),
    getProducts(),
  ]);
  const top3 = pickTop3(rankedProducts);
  const reviewTotal = allProducts.reduce((sum, p) => sum + (effectiveRating(p).count ?? 0), 0);
  const stats = [
    { label: "掲載商品", value: allProducts.length.toLocaleString(), unit: "点" },
    { label: "もとにした口コミ", value: reviewTotal.toLocaleString(), unit: "件" },
    { label: "楽天の価格・評価", value: "毎週", unit: "更新" },
  ];
  const giftProducts = resolveGiftItems(allProducts)
    .map((item) => item.product)
    .filter((p) => giftHeroSlugs.includes(p.slug) && p.image_url);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. 2択。黄色はここのボタンだけに使う */}
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-12 pb-10 md:py-20">
          <div className="grid md:max-w-2xl">
            <SpillingBottle className="[grid-area:1/1] w-full h-auto overflow-visible" />
            <h1 className="relative [grid-area:1/1] text-[34px] min-[360px]:text-[40px] md:text-7xl font-black leading-[1.25] tracking-tight whitespace-nowrap">
              俺の肌に、
              <br />
              俺のコスメ。
            </h1>
          </div>
          <div className="mt-6 md:mt-10 grid md:grid-cols-2 gap-3 md:gap-4 md:max-w-2xl">
            <Link
              href="/ranking"
              className="flex items-center justify-center py-5 bg-cta text-navy text-xl font-black rounded-lg hover:opacity-90 transition-opacity"
            >
              ランキングを見る
            </Link>
            <Link
              href="/diagnosis"
              className="flex items-center justify-center py-5 border-2 border-white text-white text-xl font-black rounded-lg hover:bg-white hover:text-navy transition-colors"
            >
              6問で肌診断
            </Link>
          </div>
        </div>
      </section>

      {/* 根拠の数字。商品データから計算する */}
      <dl className="max-w-5xl mx-auto sm:px-6 lg:px-8 grid grid-cols-3 divide-x divide-border border-b border-border text-navy text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end px-1 py-5 md:py-8">
            <dt className="mt-1 text-[10px] min-[360px]:text-[11px] md:text-[13px] text-foreground-muted">{s.label}</dt>
            <dd className="text-xl md:text-4xl font-black leading-none">
              {s.value}
              <span className="ml-0.5 text-[11px] md:text-base font-bold">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* 2. TOP3 */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-14 md:pt-24 text-navy">
        <h2 className="text-[40px] md:text-5xl font-black leading-none">TOP3</h2>
        <p className="mt-3 text-[13px] text-foreground-muted">
          メンズブランド・{PICK_MIN_PRICE.toLocaleString()}円以上・口コミ{PICK_MIN_REVIEWS}件以上の評価順（1ブランド1点）
        </p>
        <ol className="mt-8 md:mt-12 grid md:grid-cols-3 gap-4 md:gap-6">
          {top3.map((product, i) => {
            const { rating, count, source } = effectiveRating(product);
            const concerns = (product.concerns ?? []).flatMap((c) => tagInfo(c)?.short ?? []).slice(0, 2);
            return (
              <li key={product.id}>
                <Link href={`/products/${product.slug}`} className="group h-full flex md:flex-col items-center md:items-stretch gap-3 md:gap-4 p-3 md:p-5 border border-border rounded-lg hover:border-navy transition-colors">
                  <span className="w-7 shrink-0 text-[40px] md:text-5xl font-black leading-none">{i + 1}</span>
                  <div className="relative shrink-0 w-24 h-28 min-[360px]:w-28 min-[360px]:h-32 md:w-full md:h-72 rounded-lg overflow-hidden bg-mist">
                    {product.image_url && (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 128px, 320px"
                        className="object-contain p-3 md:p-8 mix-blend-multiply"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-foreground-muted">{product.brands?.name}</p>
                    <h3 className="text-[13px] font-bold leading-snug line-clamp-2 group-hover:underline underline-offset-4">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-[13px] text-foreground-muted">
                      {[product.categories?.name, concerns.join("・")].filter(Boolean).join("｜")}
                    </p>
                    {product.price != null && (
                      <p className="mt-2 text-xl font-black leading-none">&yen;{product.price.toLocaleString()}</p>
                    )}
                    <p className="mt-2 text-[13px]">
                      <span className="font-bold">★{rating}</span>
                      {count != null && <span className="ml-1 text-foreground-muted">{source === "amazon" ? "Amazon" : "楽天"} {count.toLocaleString()}件</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
        <Link
          href="/ranking"
          className="mt-10 md:mt-14 flex items-center justify-center py-5 border-2 border-navy text-xl font-black rounded-lg hover:bg-navy hover:text-white transition-colors"
        >
          もっと見る
        </Link>
      </section>

      {/* 3. カテゴリ */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 md:pt-24 text-navy">
        <h2 className="text-xl font-black">種類で選ぶ</h2>
        <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-5 md:gap-6">
          {categories.map((cat) => {
            const image = allProducts.find((p) => p.slug === categoryImageSlugs[cat.slug])?.image_url;
            return (
              <Link key={cat.id} href={`/ranking/${cat.slug}`} className="group text-center">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-mist">
                  {image && (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 25vw, 230px"
                      className="object-contain p-2 md:p-8 mix-blend-multiply"
                    />
                  )}
                </div>
                <span className="mt-2 block text-[9px] min-[360px]:text-[11px] md:text-base font-bold whitespace-nowrap group-hover:underline underline-offset-4">
                  {categoryShortNames[cat.slug] ?? cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. ギフト（贈る人向けの入口） */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
        <Link
          href="/gift"
          className="flex items-center justify-between gap-4 rounded-lg bg-mist text-navy px-5 md:px-12 py-8 md:py-12"
        >
          <div className="shrink-0">
            <h2 className="text-xl md:text-3xl font-black leading-snug">
              彼氏・夫への
              <br />
              プレゼントに
            </h2>
            <span className="mt-3 inline-block text-[13px] font-bold underline underline-offset-4">ギフトを選ぶ</span>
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

      {/* 5. 順位の決め方。/about の編集方針と同じ内容にする */}
      <section className="border-t border-border">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-12 md:py-16 text-navy">
          <h2 className="text-xl font-black">順位の決め方</h2>
          <ul className="mt-4 grid md:grid-cols-3 gap-3 text-[15px] font-bold">
            {["口コミの評価が高い順", "口コミが少ない商品は対象外", "広告料で順位は変えない"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M3 9.5 7 13.5 15 5" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
          <Link href="/about" className="mt-5 inline-block text-[13px] font-bold underline underline-offset-4">
            運営者情報・編集方針
          </Link>
        </div>
      </section>
    </>
  );
}
