import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CategoryTiles } from "@/components/CategoryTiles";
import { HeroPicks, type HeroPickGroup } from "@/components/HeroPicks";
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
      <defs>
        {/* すりガラスの丸みと、金属キャップの光り方 */}
        <linearGradient id="spill-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef3f8" />
          <stop offset="1" stopColor="#c3d3e3" />
        </linearGradient>
        <linearGradient id="spill-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7f93a8" />
          <stop offset="0.35" stopColor="#dfe7ef" />
          <stop offset="1" stopColor="#6f849a" />
        </linearGradient>
      </defs>
      <g className="spill-bottle">
        {/* 首のない円柱ボトルに、同じ太さの平たいキャップ */}
        <rect className="spill-cap" x="315" y="6" width="30" height="24" rx="2" fill="url(#spill-metal)" />
        <rect x="315" y="30" width="30" height="68" rx="2.5" fill="url(#spill-glass)" />
        <path d="M315 33 C315 31 316 30 317.5 30 L321 30 L321 98 L317.5 98 C316 98 315 97 315 95.5 Z" fill="#2c6ca3" opacity="0.6" />
        <rect x="339.5" y="34" width="2" height="58" rx="1" fill="#fff" />
        <rect x="325" y="74" width="10" height="1.6" fill="#0b1f3f" />
        <rect x="326.5" y="78" width="7" height="1" fill="#0b1f3f" opacity="0.6" />
      </g>
    </svg>
  );
}

// PCの右側に出す商品。種類ごとにメンズブランドの上位5点。「すべて」は各種類の1位を集める
const HERO_PER_CATEGORY = 5;
function buildHeroGroups(
  categories: { slug: string; name: string }[],
  rankedByCategory: ProductWithRelations[][],
): HeroPickGroup[] {
  const groups = categories
    .map((c, i) => ({
      slug: c.slug,
      label: c.name,
      items: rankedByCategory[i]
        .filter((p) => isMens(p) && p.image_url)
        .slice(0, HERO_PER_CATEGORY)
        .map((p, rank) => ({
          slug: p.slug,
          name: p.name,
          brand: p.brands?.name ?? "",
          image: p.image_url!,
          price: p.price,
          rating: effectiveRating(p).rating,
          rank: rank + 1,
          category: c.name,
        })),
    }))
    .filter((g) => g.items.length > 0);
  return [{ slug: "all", label: "すべて", items: groups.map((g) => g.items[0]) }, ...groups];
}

// トップは「ランキング」か「診断」へ送るための入口。要素を増やさず、上から順に一本道で誘導する。
export default async function Home() {
  const [rankedProducts, allProducts, categories] = await Promise.all([
    getRankedProducts(),
    getProducts(),
    getCategories(),
  ]);
  const rankedByCategory = await Promise.all(categories.map((c) => getRankedProducts(c.slug)));
  const heroGroups = buildHeroGroups(categories, rankedByCategory);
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
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-12 pb-10 md:pt-14 md:pb-16 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-12">
          <div>
          <div className="grid md:max-w-[520px]">
            <SpillingBottle className="[grid-area:1/1] w-full h-auto overflow-visible" />
            <h1 className="relative [grid-area:1/1] text-[34px] min-[360px]:text-[40px] md:text-[52px] font-black leading-[1.25] tracking-tight whitespace-nowrap">
              俺の肌に、
              <br />
              俺のコスメ。
            </h1>
          </div>
          <div className="mt-6 md:mt-8 grid md:flex gap-3">
            <Link
              href="/ranking"
              className="flex items-center justify-center py-4 md:w-52 md:py-3 bg-cta text-navy text-lg md:text-base font-black rounded-lg hover:opacity-90 transition-opacity"
            >
              ランキングを見る
            </Link>
            <Link
              href="/diagnosis"
              className="flex items-center justify-center py-4 md:w-52 md:py-3 border-2 border-white text-white text-lg md:text-base font-black rounded-lg hover:bg-white hover:text-navy transition-colors"
            >
              6問で肌診断
            </Link>
          </div>
          </div>

          {/* PCの右側。種類を選ぶと、その種類の上位商品が入れ替わって表示される */}
          <div className="hidden lg:block">
            <HeroPicks groups={heroGroups} />
          </div>
        </div>
      </section>

      {/* 根拠の数字。商品データから計算する */}
      <dl className="max-w-5xl mx-auto sm:px-6 lg:px-8 grid grid-cols-3 divide-x divide-border border-b border-border text-navy text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end px-1 py-5 md:py-6">
            <dt className="mt-1 text-[10px] min-[360px]:text-[11px] md:text-[13px] text-foreground-muted">{s.label}</dt>
            <dd className="text-xl md:text-3xl font-black leading-none">
              {s.value}
              <span className="ml-0.5 text-[11px] md:text-base font-bold">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* 2. TOP3 */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-14 md:pt-20 text-navy">
        <h2 className="text-[32px] md:text-4xl font-black leading-none">TOP3</h2>
        <p className="mt-3 text-[13px] text-foreground-muted">
          メンズブランド・{PICK_MIN_PRICE.toLocaleString()}円以上・口コミ{PICK_MIN_REVIEWS}件以上の評価順（1ブランド1点）
        </p>
        <ol className="mt-6 md:mt-8 grid md:grid-cols-3 gap-3 md:gap-5">
          {top3.map((product, i) => {
            const { rating, count, source } = effectiveRating(product);
            const concerns = (product.concerns ?? []).flatMap((c) => tagInfo(c)?.short ?? []).slice(0, 2);
            return (
              <li key={product.id}>
                <Link href={`/products/${product.slug}`} className="group h-full flex md:flex-col items-center md:items-stretch gap-3 md:gap-4 p-3 md:p-5 border border-border rounded-lg hover:border-navy transition-colors">
                  <span className="w-7 shrink-0 text-[32px] md:text-4xl font-black leading-none">{i + 1}</span>
                  <div className="relative shrink-0 w-24 h-28 min-[360px]:w-28 min-[360px]:h-32 md:w-full md:h-56 rounded-lg overflow-hidden bg-mist">
                    {product.image_url && (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 128px, 320px"
                        className="object-contain p-3 md:p-6 mix-blend-multiply"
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
          className="mt-8 md:mt-10 md:w-64 md:mx-auto flex items-center justify-center py-4 md:py-3 border-2 border-navy text-lg md:text-base font-black rounded-lg hover:bg-navy hover:text-white transition-colors"
        >
          もっと見る
        </Link>
      </section>

      {/* 3. カテゴリ */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 md:pt-20 text-navy">
        <h2 className="text-xl font-black">種類で選ぶ</h2>
        <CategoryTiles />
      </section>

      {/* 4. ギフト（贈る人向けの入口） */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-20">
        <Link
          href="/gift"
          className="flex items-center justify-between gap-4 rounded-lg bg-mist text-navy px-5 md:px-10 py-8 md:py-8"
        >
          <div className="shrink-0">
            <h2 className="text-xl md:text-2xl font-black leading-snug">
              彼氏・夫への
              <br />
              プレゼントに
            </h2>
            <span className="mt-3 inline-block text-[13px] font-bold underline underline-offset-4">ギフトを選ぶ</span>
          </div>
          <div className="shrink-0 flex gap-2 md:gap-6">
            {giftProducts.map((p) => (
              <div key={p.slug} className="relative w-10 min-[360px]:w-12 md:w-20 h-32 md:h-36 max-[359px]:last:hidden">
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
