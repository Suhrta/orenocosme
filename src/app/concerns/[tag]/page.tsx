import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/data";
import { effectiveRating } from "@/lib/types";
import type { ProductWithRelations } from "@/lib/types";
import { ALL_TAG_KEYS, CONCERN_KEYS, SKIN_TYPE_KEYS, tagInfo } from "@/lib/tags";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 3600;

export function generateStaticParams() {
  return ALL_TAG_KEYS.map((tag) => ({ tag }));
}

// 種類ごとに最初から見せる件数。残りは「もっと見る」で開く
const VISIBLE_COUNT = 4;

const hasTag = (p: ProductWithRelations, tag: string) =>
  p.skin_types?.includes(tag) || p.concerns?.includes(tag);

const byRating = (a: ProductWithRelations, b: ProductWithRelations) => {
  const ra = effectiveRating(a), rb = effectiveRating(b);
  return (rb.rating ?? 0) - (ra.rating ?? 0) || (rb.count ?? 0) - (ra.count ?? 0);
};

function titleFor(label: string, kind: "skin" | "concern") {
  return kind === "skin"
    ? `${label}の男性向けメンズスキンケアおすすめ｜洗顔・化粧水・乳液を口コミで比較【2026年】`
    : `メンズの${label}におすすめのスキンケア｜洗顔・化粧水・乳液を口コミで比較【2026年】`;
}

export async function generateMetadata(props: PageProps<"/concerns/[tag]">): Promise<Metadata> {
  const { tag } = await props.params;
  const info = tagInfo(tag);
  if (!info) return {};
  const title = titleFor(info.label, info.kind);
  const description = `${info.desc}男性に向けて、${info.label}${info.kind === "skin" ? "に合う" : "のケアに向いた"}メンズコスメを洗顔・化粧水・乳液・オールインワンなどカテゴリ別に紹介。Amazon・楽天の口コミ評価が高い順に比較できます。`;
  return {
    title,
    description,
    alternates: { canonical: `https://oreno-cosme.com/concerns/${tag}` },
  };
}

export default async function ConcernPage(props: PageProps<"/concerns/[tag]">) {
  const { tag } = await props.params;
  const info = tagInfo(tag);
  if (!info) notFound();

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const tagged = products.filter((p) => hasTag(p, tag));

  const sections = categories
    .map((c) => ({
      category: c,
      items: tagged.filter((p) => p.category_id === c.id).sort(byRating).slice(0, 8),
    }))
    .filter((s) => s.items.length > 0);

  const siblings = (info.kind === "skin" ? SKIN_TYPE_KEYS : CONCERN_KEYS).filter((k) => k !== tag);
  const others = (info.kind === "skin" ? CONCERN_KEYS : SKIN_TYPE_KEYS);

  const listed = sections.flatMap((s) => s.items);
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: titleFor(info.label, info.kind),
    numberOfItems: listed.length,
    itemListElement: listed.map((p, i) => ({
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
      { "@type": "ListItem", position: 2, name: "肌質・悩みから探す", item: "https://oreno-cosme.com/concerns" },
      { "@type": "ListItem", position: 3, name: info.label, item: `https://oreno-cosme.com/concerns/${tag}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <nav className="mb-5 text-xs text-white/70">
            <Link href="/" className="hover:text-white">トップ</Link>
            <span className="mx-1.5">/</span>
            <Link href="/concerns" className="hover:text-white">肌質・悩みから探す</Link>
          </nav>
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">
            {info.kind === "skin" ? `${info.label}の男性に` : `メンズの「${info.label}」に`}
            <br />
            おすすめのスキンケア
          </h1>
          <p className="mt-3 text-[13px] text-white/70">口コミ評価が高い順・{tagged.length}商品</p>
          {sections.length > 1 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {sections.map((s) => (
                <a
                  key={s.category.id}
                  href={`#${s.category.slug}`}
                  className="px-4 py-2 text-sm font-bold border border-white/60 rounded-full hover:bg-white hover:text-navy transition-colors"
                >
                  {s.category.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {sections.map((s) => (
        <section key={s.category.id} id={s.category.slug} className="pt-10 pb-4 scroll-mt-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-navy">
                  {s.category.name}
                </h2>
              </div>
              <Link href={`/ranking/${s.category.slug}`} className="text-sm text-foreground-muted hover:text-navy">
                ランキング →
              </Link>
            </div>
            <CardGrid items={s.items.slice(0, VISIBLE_COUNT)} />
            {s.items.length > VISIBLE_COUNT && (
              <details className="mt-4">
                <summary className="flex items-center justify-center py-4 border-2 border-navy text-navy font-black rounded-lg cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-navy hover:text-white transition-colors">
                  もっと見る（あと{s.items.length - VISIBLE_COUNT}点）
                </summary>
                <div className="mt-4">
                  <CardGrid items={s.items.slice(VISIBLE_COUNT)} />
                </div>
              </details>
            )}
          </div>
        </section>
      ))}

      <p className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-[11px] text-foreground-muted">
        肌質・悩みとの相性は、商品の特徴や口コミをもとに当サイトで分類したものです。効果を保証するものではありません。
      </p>

      <section className="bg-mist py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h2 className="text-base font-black text-navy mb-3">
              {info.kind === "skin" ? "ほかの肌質から探す" : "ほかの悩みから探す"}
            </h2>
            <TagLinks keys={siblings} />
          </div>
          <div>
            <h2 className="text-base font-black text-navy mb-3">
              {info.kind === "skin" ? "悩みから探す" : "肌質から探す"}
            </h2>
            <TagLinks keys={others} />
          </div>
          <div className="pt-2">
            <Link href="/diagnosis" className="flex items-center justify-center py-5 bg-cta text-navy text-base md:text-xl font-black rounded-lg hover:opacity-90 transition-opacity">
              肌質がわからない人は、6問で肌診断
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function CardGrid({ items }: { items: ProductWithRelations[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

function TagLinks({ keys }: { keys: readonly string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {keys.map((k) => {
        const t = tagInfo(k);
        if (!t) return null;
        return (
          <Link
            key={k}
            href={`/concerns/${k}`}
            className="text-sm px-4 py-2 bg-white border border-border rounded-full text-navy hover:border-navy transition-colors"
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
