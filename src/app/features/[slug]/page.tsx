import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/data";
import { features, getFeature, resolveSection } from "@/lib/features";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 3600;

export function generateStaticParams() {
  return features.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata(
  props: PageProps<"/features/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const feature = getFeature(slug);
  if (!feature) return {};
  return {
    title: feature.title,
    description: feature.description,
    alternates: { canonical: `https://oreno-cosme.com/features/${feature.slug}` },
    openGraph: { title: feature.title, description: feature.description },
  };
}

export default async function FeaturePage(props: PageProps<"/features/[slug]">) {
  const { slug } = await props.params;
  const feature = getFeature(slug);
  if (!feature) notFound();

  const all = await getProducts();
  const sections = feature.sections
    .map((s) => ({ ...s, products: resolveSection(s, all) }))
    .filter((s) => s.products.length > 0);

  const others = features.filter((f) => f.slug !== feature.slug);

  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const sets = (feature.sets ?? []).map((set) => {
    const items = set.slugs.map((s) => bySlug.get(s)).filter((p) => p != null);
    const total = items.reduce((sum, p) => sum + (p.price ?? 0), 0);
    return { ...set, items, total };
  });

  const faqJsonLd = feature.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: feature.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  const allListed = sections.flatMap((s) => s.products);
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: feature.shortTitle,
    numberOfItems: allListed.length,
    itemListElement: allListed.map((p, i) => ({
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
      { "@type": "ListItem", position: 2, name: "特集", item: "https://oreno-cosme.com/features" },
      { "@type": "ListItem", position: 3, name: feature.shortTitle, item: `https://oreno-cosme.com/features/${feature.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}

      <section className="bg-background-secondary py-10 md:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-foreground-muted mb-4">
            <Link href="/" className="hover:text-foreground">トップ</Link>
            <span className="mx-1.5">/</span>
            <Link href="/features" className="hover:text-foreground">特集</Link>
          </nav>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-3xl" aria-hidden>{feature.emoji}</span>
            {feature.badge && (
              <span className="text-[10px] font-bold px-2 py-0.5 bg-foreground text-white rounded">
                {feature.badge}
              </span>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-snug mb-4">
            {feature.title}
          </h1>
          <div className="space-y-3 text-sm md:text-base text-foreground-muted leading-relaxed">
            {feature.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="text-xs text-foreground-muted mt-4">
            更新日: <time dateTime={feature.updatedAt}>{feature.updatedAt.replaceAll("-", "/")}</time>
            <span className="ml-2">※ 本ページには広告（アフィリエイトリンク）を含みます</span>
          </p>
        </div>
      </section>

      {sections.length > 1 && (
        <nav className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <p className="text-xs font-bold text-foreground mb-2">目次</p>
          <ol className="space-y-1 text-sm">
            {sections.map((s, i) => (
              <li key={i}>
                <a href={`#section-${i}`} className="text-foreground-muted hover:text-foreground underline-offset-2 hover:underline">
                  {i + 1}. {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {feature.tips && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="border border-border rounded-lg p-5 md:p-6 bg-white">
            <h2 className="text-base md:text-lg font-bold text-foreground mb-3">{feature.tips.heading}</h2>
            <ul className="space-y-2 text-sm text-foreground-muted leading-relaxed">
              {feature.tips.items.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-foreground font-bold">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={i} id={`section-${i}`} className="py-10 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">{s.heading}</h2>
            <div className="w-10 h-[3px] bg-foreground mb-3" />
            {s.lead && (
              <p className="text-sm text-foreground-muted leading-relaxed mb-6 max-w-3xl">{s.lead}</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {s.products.map((p) => (
                <div key={p.id} className="flex flex-col gap-2">
                  <ProductCard product={p} />
                  {s.notes?.[p.slug] && (
                    <p className="text-xs text-foreground-muted leading-relaxed px-1">{s.notes[p.slug]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {sets.length > 0 && (
        <section className="bg-background-secondary py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">{feature.setsHeading ?? "おすすめセット"}</h2>
            <div className="w-10 h-[3px] bg-foreground mb-6" />
            <div className="grid md:grid-cols-3 gap-4">
              {sets.map((set) => (
                <div key={set.name} className="bg-white border border-border rounded-lg p-5 flex flex-col">
                  <h3 className="text-base font-bold text-foreground mb-1">{set.name}</h3>
                  <p className="text-xs text-foreground-muted leading-relaxed mb-4">{set.lead}</p>
                  <ul className="space-y-2 mb-4">
                    {set.items.map((p) => (
                      <li key={p.id}>
                        <Link href={`/products/${p.slug}`} className="flex items-baseline justify-between gap-3 text-sm hover:underline underline-offset-2">
                          <span className="text-foreground">
                            <span className="text-xs text-foreground-muted mr-1">{p.categories?.name}</span>
                            {p.brands?.name} {p.name}
                          </span>
                          <span className="text-foreground-muted shrink-0">{p.price != null ? `¥${p.price.toLocaleString()}` : "-"}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-auto pt-3 border-t border-border text-right text-sm">
                    合計 <span className="text-lg font-bold text-foreground">¥{set.total.toLocaleString()}</span>
                    <span className="text-xs text-foreground-muted">（参考価格）</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {feature.extraTips?.map((block) => (
        <section key={block.heading} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="border border-border rounded-lg p-5 md:p-6 bg-white">
            <h2 className="text-base md:text-lg font-bold text-foreground mb-3">{block.heading}</h2>
            <ul className="space-y-2 text-sm text-foreground-muted leading-relaxed">
              {block.items.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-foreground font-bold">・</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {feature.faq && feature.faq.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">よくある質問</h2>
          <div className="w-10 h-[3px] bg-foreground mb-6" />
          <div className="divide-y divide-border border-y border-border">
            {feature.faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-sm md:text-base font-bold text-foreground">
                  <span>Q. {f.q}</span>
                  <span className="text-foreground-muted group-open:rotate-45 transition-transform">＋</span>
                </summary>
                <p className="mt-3 text-sm text-foreground-muted leading-relaxed">A. {f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="bg-background-secondary py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-foreground mb-5 font-brush">ほかの特集</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {others.map((f) => (
              <Link
                key={f.slug}
                href={`/features/${f.slug}`}
                className="flex items-center gap-3 bg-white border border-border rounded-lg p-4 hover:shadow-md transition-all"
              >
                <span className="text-2xl" aria-hidden>{f.emoji}</span>
                <span className="text-sm font-bold text-foreground">{f.shortTitle}</span>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/diagnosis" className="inline-flex items-center px-6 py-3 bg-foreground text-white text-sm font-medium rounded hover:bg-foreground/90 transition-colors">
              自分に合うアイテムがわからない人は 無料AI肌診断へ
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
