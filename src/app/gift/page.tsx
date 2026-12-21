import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GiftCard } from "@/components/GiftCard";
import { getProducts } from "@/lib/data";
import {
  GIFT_UPDATED_AT,
  giftHeroSlugs,
  giftPersonaGroups,
  giftPriceBands,
  giftSeasons,
  giftTips,
  resolveGiftItems,
} from "@/lib/gift";

export const revalidate = 3600;

const PAGE_URL = "https://oreno-cosme.com/gift";
const TITLE = "彼氏・夫へのスキンケアプレゼント｜失敗しないメンズコスメギフトまとめ";
const DESCRIPTION =
  "彼氏・夫へのプレゼントに、何を贈ればいいか迷っている女性へ。洗面台に置きたくなるパッケージのメンズスキンケアを、3,000円以下・3,000〜5,000円・5,000円以上の予算別と、肌の悩み・年代・ライフスタイル別に紹介します。";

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

// スマホは横スクロール（次のカードを少し見せる）、md以上は3列グリッド
const rowClass =
  "-mx-4 px-4 sm:-mx-6 sm:px-6 scroll-px-4 sm:scroll-px-6 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-16 md:overflow-visible md:pb-0";
const chipClass =
  "inline-flex items-center px-4 py-2.5 text-sm bg-white border border-border rounded-full text-foreground hover:border-foreground transition-colors";

export default async function GiftPage() {
  const items = resolveGiftItems(await getProducts());
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  const pick = (slugs: string[]) => slugs.flatMap((s) => bySlug.get(s) ?? []);

  const bands = giftPriceBands
    .map((band) => ({
      ...band,
      items: items
        .filter(({ product }) => product.price != null && band.match(product.price))
        .sort((a, b) => (a.product.price ?? 0) - (b.product.price ?? 0)),
    }))
    .filter((band) => band.items.length > 0);
  const personaGroups = giftPersonaGroups.map((g) => ({
    ...g,
    personas: g.personas.map((p) => ({ ...p, items: pick(p.slugs) })).filter((p) => p.items.length > 0),
  }));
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

      <section className="bg-background-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 md:pb-20">
          <nav className="text-xs text-foreground-muted">
            <Link href="/" className="hover:text-foreground">トップ</Link>
            <span className="mx-1.5">/</span>
            <span className="text-foreground">ギフト</span>
          </nav>
          <div className="mt-8 md:mt-10 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="md:order-2 grid grid-cols-3 gap-3 md:gap-5">
              {heroItems.map(({ product }) => (
                <div key={product.slug} className="relative aspect-[1/2]">
                  <Image
                    src={product.image_url!}
                    alt={`${product.brands?.name ?? ""} ${product.name}`}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 30vw, 16vw"
                    className="object-contain mix-blend-multiply"
                  />
                </div>
              ))}
            </div>
            <div>
              <h1 className="font-bold text-foreground">
                <span className="block text-3xl md:text-4xl leading-snug">
                  彼氏・夫への
                  <br />
                  スキンケアプレゼント
                </span>
                <span className="block mt-3 text-base md:text-lg font-medium text-foreground-muted">
                  失敗しないメンズコスメギフトまとめ
                </span>
              </h1>
              <p className="mt-6 text-sm md:text-base text-foreground leading-loose">
                何を贈ればいいかわからない。そんなときは、肌にくわしくなくても選べる「予算」と「彼のタイプ」から。洗面台に置きたくなる見た目のものだけを選びました。
              </p>
              <p className="mt-4 text-xs text-foreground-muted">
                更新日: <time dateTime={GIFT_UPDATED_AT}>{GIFT_UPDATED_AT.replaceAll("-", "/")}</time>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <h2 className="text-xl md:text-2xl font-bold text-foreground">失敗しない選び方は、3つだけ</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-8 md:gap-12">
          {giftTips.map((tip) => (
            <div key={tip.title} className="border-t border-foreground pt-4">
              <h3 className="text-base font-bold text-foreground">{tip.title}</h3>
              <p className="mt-2 text-sm text-foreground-muted leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>

        <nav aria-label="ギフトの選び方" className="mt-12 rounded-lg bg-background-secondary p-5 md:p-8 space-y-6">
          <div>
            <p className="mb-3 text-sm font-bold text-foreground">予算から選ぶ</p>
            <div className="flex flex-wrap gap-2">
              {bands.map((b) => (
                <a key={b.id} href={`#${b.id}`} className={chipClass}>{b.label}</a>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm font-bold text-foreground">贈る相手から選ぶ</p>
            <div className="flex flex-wrap gap-2">
              {personaGroups.flatMap((g) => g.personas).map((p) => (
                <a key={p.id} href={`#${p.id}`} className={chipClass}>{p.label}</a>
              ))}
            </div>
          </div>
        </nav>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">価格帯で選ぶ</h2>
        {bands.map((band) => (
          <div key={band.id} id={band.id} className="pt-10 md:pt-14 scroll-mt-16">
            <h3 className="text-xl md:text-2xl font-bold text-foreground">{band.label}</h3>
            <p className="mt-2 mb-6 md:mb-8 text-sm text-foreground-muted leading-relaxed max-w-2xl">{band.lead}</p>
            <div className={rowClass}>
              {band.items.map((item) => (
                <div key={item.slug} className="shrink-0 w-[80%] sm:w-[45%] md:w-auto snap-start">
                  <GiftCard item={item} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="mt-8 text-xs text-foreground-muted leading-relaxed">
          ※ 価格は参考価格です。実際の販売価格や、ギフト包装・お届け日は各販売サイトでご確認ください。
        </p>
      </section>

      <section className="bg-background-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">贈る相手で選ぶ</h2>
          {personaGroups.map((group) => (
            <div key={group.label} className="pt-12 md:pt-16">
              <p className="text-sm font-bold text-foreground-muted border-b border-border pb-3">{group.label}</p>
              {group.personas.map((persona) => (
                <div key={persona.id} id={persona.id} className="pt-8 md:pt-10 scroll-mt-16">
                  <h3 className="text-lg md:text-xl font-bold text-foreground">{persona.heading}</h3>
                  <p className="mt-2 mb-6 text-sm text-foreground-muted leading-relaxed max-w-2xl">{persona.lead}</p>
                  <div className={rowClass}>
                    {persona.items.map((item) => (
                      <div key={item.slug} className="shrink-0 w-[72%] sm:w-[40%] md:w-auto snap-start">
                        <GiftCard item={item} compact />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">贈るタイミングで選ぶ</h2>
        <div className="mt-10 grid sm:grid-cols-2 gap-x-12 gap-y-10">
          {giftSeasons.map((season) => (
            <div key={season.name} className="border-t border-border pt-5">
              <h3 className="text-lg font-bold text-foreground">{season.name}</h3>
              <p className="mt-1 text-xs text-foreground-muted">{season.when}</p>
              <p className="mt-3 text-sm text-foreground leading-relaxed">{season.body}</p>
              <Link
                href={season.link.href}
                className="mt-3 inline-block py-1 text-sm font-medium text-foreground underline underline-offset-4 hover:text-foreground-muted"
              >
                {season.link.label}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-14 text-sm text-foreground-muted leading-relaxed">
          渡し方のコツや避けたいギフトは
          <Link href="/features/gift-for-boyfriend" className="text-foreground underline underline-offset-4 mx-1">
            タイプ別コスメギフト特集
          </Link>
          でも紹介しています。
        </p>
      </section>
    </>
  );
}
