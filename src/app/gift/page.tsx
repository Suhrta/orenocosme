import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RankingCard } from "@/components/RankingCard";
import { getProducts } from "@/lib/data";
import {
  GIFT_MAIN_BAND,
  GIFT_UPDATED_AT,
  giftHeroSlugs,
  giftPersonas,
  giftPriceBands,
  giftTips,
  resolveGiftItems,
  type ResolvedGiftItem,
} from "@/lib/gift";
import { effectiveRating } from "@/lib/types";

export const revalidate = 3600;

const PAGE_URL = "https://oreno-cosme.com/gift";
const TITLE = "彼氏・夫へのスキンケアプレゼント｜失敗しないメンズコスメギフトまとめ";
const DESCRIPTION =
  "彼氏・夫へのプレゼントに、何を贈ればいいか迷っている人へ。メンズスキンケアを、3,000円以下・3,000〜5,000円・5,000円以上の予算別と、彼のタイプ別に選べます。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: "オレのコスメ",
    type: "website",
    locale: "ja_JP",
    images: [{ url: "/images/gift-og.jpg", width: 1200, height: 630, alt: "彼氏・夫へのスキンケアギフト" }],
  },
};

// 価格帯ごとに最初から見せる件数。残りは「もっと見る」で開く
const VISIBLE_COUNT = 3;

function GiftList({ items }: { items: ResolvedGiftItem[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((item) => (
        <RankingCard key={item.slug} product={item.product} reason={item.forWho} placement="gift" />
      ))}
    </ul>
  );
}

export default async function GiftPage() {
  const items = resolveGiftItems(await getProducts());
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  const pick = (slugs: string[]) => slugs.flatMap((s) => bySlug.get(s) ?? []);

  const bands = giftPriceBands
    .map((band) => ({
      ...band,
      items: items
        .filter(({ product }) => product.price != null && band.match(product.price))
        .sort((a, b) => (effectiveRating(b.product).rating ?? 0) - (effectiveRating(a.product).rating ?? 0)),
    }))
    .filter((band) => band.items.length > 0);
  const personas = giftPersonas.map((p) => ({ ...p, items: pick(p.slugs) })).filter((p) => p.items.length > 0);
  const heroItems = pick(giftHeroSlugs).filter((i) => i.product.image_url);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: TITLE,
    numberOfItems: items.length,
    itemListElement: items.map(({ product }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://oreno-cosme.com/products/${product.slug}`,
      name: product.name,
    })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: "https://oreno-cosme.com" },
      { "@type": "ListItem", position: 2, name: "ギフト", item: PAGE_URL },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-4 pb-8 md:pb-14">
          <nav className="text-xs text-white/70">
            <Link href="/" className="hover:text-white">トップ</Link>
            <span className="mx-1.5">/</span>
            <span className="text-white">ギフト</span>
          </nav>
          <h1 className="mt-6 md:mt-10 font-black leading-tight">
            <span className="block text-base md:text-xl">彼氏・夫への</span>
            <span className="block text-[28px] min-[360px]:text-[32px] md:text-5xl">スキンケアプレゼント</span>
          </h1>
          <p className="mt-6 text-[15px] font-bold">予算は？</p>
          <nav aria-label="予算から選ぶ" className="mt-3 grid md:grid-cols-3 gap-3">
            {bands.map((b) => (
              <a
                key={b.id}
                href={`#${b.id}`}
                className={`flex items-center justify-between px-5 py-4 text-xl font-black rounded-lg border-2 transition-colors ${
                  b.id === GIFT_MAIN_BAND
                    ? "bg-cta border-cta text-navy hover:opacity-90"
                    : "border-white hover:bg-white hover:text-navy"
                }`}
              >
                {b.label}
                <span className="text-[13px] font-bold">{b.note}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="bg-mist">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-6 md:py-8 flex items-center gap-5 md:gap-14">
          <div className="shrink-0 flex gap-2 md:gap-6">
            {heroItems.map(({ product }) => (
              <div key={product.slug} className="relative w-9 min-[360px]:w-11 md:w-20 h-28 md:h-40">
                <Image
                  src={product.image_url!}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 96px, 160px"
                  className="object-contain mix-blend-multiply"
                />
              </div>
            ))}
          </div>
          <ul className="space-y-2 text-[13px] md:text-base font-bold text-navy">
            {giftTips.map((tip) => (
              <li key={tip} className="flex gap-2">
                <span aria-hidden="true">✓</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 text-navy">
        {bands.map((band) => (
          <section key={band.id} id={band.id} className="pt-12 md:pt-16 scroll-mt-16">
            <h2 className="text-2xl md:text-3xl font-black">{band.label}</h2>
            <p className="mt-1 text-[13px] text-foreground-muted">口コミの評価が高い順</p>
            <GiftList items={band.items.slice(0, VISIBLE_COUNT)} />
            {band.items.length > VISIBLE_COUNT && (
              <details className="mt-3">
                <summary className="flex items-center justify-center py-4 border-2 border-navy font-black rounded-lg cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-navy hover:text-white transition-colors">
                  もっと見る（あと{band.items.length - VISIBLE_COUNT}点）
                </summary>
                <GiftList items={band.items.slice(VISIBLE_COUNT)} />
              </details>
            )}
          </section>
        ))}

        <section className="pt-14 md:pt-20">
          <h2 className="text-2xl md:text-3xl font-black">彼のタイプで選ぶ</h2>
          <div className="mt-4 space-y-3">
            {personas.map((persona) => (
              <details key={persona.id} id={persona.id} name="persona" className="group scroll-mt-24">
                <summary className="flex items-center justify-between px-5 py-5 bg-mist text-base font-black rounded-lg cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  {persona.label}
                  <span aria-hidden="true" className="group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
                </summary>
                <GiftList items={persona.items} />
              </details>
            ))}
          </div>
        </section>

        <p className="mt-10 text-[11px] text-foreground-muted">
          価格は参考価格です。販売価格・ギフト包装・お届け日は購入先でご確認ください。（
          <time dateTime={GIFT_UPDATED_AT}>{GIFT_UPDATED_AT.replaceAll("-", "/")}</time> 更新）
        </p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-bold">
          <Link href="/features/christmas-gift-2026" className="underline underline-offset-4">クリスマス特集</Link>
          <Link href="/features/gift-for-boyfriend" className="underline underline-offset-4">渡し方のコツ</Link>
        </p>
      </div>
    </>
  );
}
