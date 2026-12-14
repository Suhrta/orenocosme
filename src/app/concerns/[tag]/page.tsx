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

      <section className="bg-background-secondary py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-foreground-muted mb-4">
            <Link href="/" className="hover:text-foreground">トップ</Link>
            <span className="mx-1.5">/</span>
            <Link href="/concerns" className="hover:text-foreground">肌質・悩みから探す</Link>
          </nav>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-snug mb-3">
            {info.kind === "skin" ? `${info.label}の男性におすすめのメンズスキンケア` : `メンズの「${info.label}」におすすめのスキンケア`}
          </h1>
          <p className="text-sm md:text-base text-foreground-muted leading-relaxed max-w-3xl">
            {info.desc}人に向けて、{info.label}
            {info.kind === "skin" ? "に合う" : "のケアに向いた"}
            メンズコスメを{sections.length}カテゴリ・{tagged.length}商品から選びました。各カテゴリとも、Amazon・楽天の口コミ評価が高い順に並べています。
          </p>
          <p className="text-xs text-foreground-muted mt-3">
            ※ 肌質・悩みとの相性は、商品の特徴や口コミをもとに当サイトで分類したものです。効果を保証するものではありません。
          </p>
          {sections.length > 1 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {sections.map((s) => (
                <a
                  key={s.category.id}
                  href={`#${s.category.slug}`}
                  className="text-xs px-3 py-1.5 bg-white border border-border rounded-full text-foreground hover:border-foreground transition-colors"
                >
                  {s.category.name}（{s.items.length}）
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {sections.map((s) => (
        <section key={s.category.id} id={s.category.slug} className="py-10 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-foreground">
                  {info.label}{info.kind === "skin" ? "向けの" : "におすすめの"}{s.category.name}
                </h2>
                <div className="w-10 h-[3px] bg-foreground mt-2" />
              </div>
              <Link href={`/ranking/${s.category.slug}`} className="text-sm text-foreground-muted hover:text-foreground">
                {s.category.name}ランキング →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {s.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="bg-background-secondary py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h2 className="text-base font-bold text-foreground mb-3">
              {info.kind === "skin" ? "ほかの肌質から探す" : "ほかの悩みから探す"}
            </h2>
            <TagLinks keys={siblings} />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground mb-3">
              {info.kind === "skin" ? "悩みから探す" : "肌質から探す"}
            </h2>
            <TagLinks keys={others} />
          </div>
          <div className="pt-2">
            <Link href="/diagnosis" className="inline-flex items-center px-6 py-3 bg-foreground text-white text-sm font-medium rounded hover:bg-foreground/90 transition-colors">
              自分の肌質がわからない人は 無料AI肌診断へ
            </Link>
          </div>
        </div>
      </section>
    </>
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
            className="text-sm px-4 py-2 bg-white border border-border rounded-full text-foreground hover:border-foreground transition-colors"
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
