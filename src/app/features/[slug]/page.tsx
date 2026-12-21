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

      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <nav className="mb-5 text-xs text-white/70">
            <Link href="/" className="hover:text-white">トップ</Link>
            <span className="mx-1.5">/</span>
            <Link href="/features" className="hover:text-white">特集</Link>
          </nav>
          {feature.badge && (
            <span className="inline-block mb-3 text-[11px] font-bold px-2 py-0.5 bg-white text-navy rounded">{feature.badge}</span>
          )}
          <h1 className="font-black leading-snug">
            <span className="block text-2xl md:text-4xl">{feature.title.split("｜")[0]}</span>
            {feature.title.includes("｜") && (
              <span className="block mt-2 text-sm md:text-lg">{feature.title.split("｜").slice(1).join("｜")}</span>
            )}
          </h1>
          <div className="mt-3 space-y-2 text-[13px] text-white/70">
            {feature.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {sections.length > 1 && (
        <nav aria-label="目次" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-wrap gap-2">
          {sections.map((s, i) => (
            <a
              key={i}
              href={`#section-${i}`}
              className="text-sm font-bold px-4 py-2.5 border border-border rounded-full text-navy hover:border-navy transition-colors"
            >
              {s.nav ?? s.heading.split("｜")[0]}
            </a>
          ))}
        </nav>
      )}

      {feature.tips && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="border border-border rounded-lg p-5 md:p-6 bg-white">
            <h2 className="text-base md:text-lg font-black text-navy mb-3">{feature.tips.heading}</h2>
            <ul className="space-y-2 text-sm text-foreground-muted leading-relaxed">
              {feature.tips.items.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-navy font-bold">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={i} id={`section-${i}`} className="py-10 scroll-mt-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl md:text-2xl font-black text-navy mb-2">{s.heading}</h2>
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
        <section className="bg-mist py-10 md:py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl md:text-2xl font-black text-navy mb-2">{feature.setsHeading ?? "おすすめセット"}</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {sets.map((set) => (
                <div key={set.name} className="bg-white border border-border rounded-lg p-5 flex flex-col">
                  <h3 className="text-base font-bold text-navy mb-1">{set.name}</h3>
                  <p className="text-xs text-foreground-muted leading-relaxed mb-4">{set.lead}</p>
                  <ul className="space-y-2 mb-4">
                    {set.items.map((p) => (
                      <li key={p.id}>
                        <Link href={`/products/${p.slug}`} className="flex items-baseline justify-between gap-3 text-sm hover:underline underline-offset-2">
                          <span className="text-navy">
                            <span className="text-xs text-foreground-muted mr-1">{p.categories?.name}</span>
                            {p.brands?.name} {p.name}
                          </span>
                          <span className="text-foreground-muted shrink-0">{p.price != null ? `¥${p.price.toLocaleString()}` : "-"}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-auto pt-3 border-t border-border text-right text-sm">
                    合計 <span className="text-lg font-bold text-navy">¥{set.total.toLocaleString()}</span>
                    <span className="text-xs text-foreground-muted">（参考価格）</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {feature.extraTips?.map((block) => (
        <section key={block.heading} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="border border-border rounded-lg p-5 md:p-6 bg-white">
            <h2 className="text-base md:text-lg font-black text-navy mb-3">{block.heading}</h2>
            <ul className="space-y-2 text-sm text-foreground-muted leading-relaxed">
              {block.items.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-navy font-bold">・</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {feature.faq && feature.faq.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-xl md:text-2xl font-black text-navy mb-2">よくある質問</h2>
          <div className="divide-y divide-border border-y border-border">
            {feature.faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-sm md:text-base font-bold text-navy">
                  <span>Q. {f.q}</span>
                  <span className="text-foreground-muted group-open:rotate-45 transition-transform">＋</span>
                </summary>
                <p className="mt-3 text-sm text-foreground-muted leading-relaxed">A. {f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="bg-mist py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-black text-navy mb-5">ほかの特集</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {others.map((f) => (
              <Link
                key={f.slug}
                href={`/features/${f.slug}`}
                className="flex items-center gap-3 bg-white border border-border rounded-lg p-4 hover:border-navy transition-colors"
              >
                <span className="text-sm font-bold text-navy">{f.shortTitle}</span>
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/diagnosis" className="flex items-center justify-center py-5 bg-cta text-navy text-base md:text-xl font-black rounded-lg hover:opacity-90 transition-opacity">
              迷ったら、6問で肌診断（無料）
            </Link>
          </div>
          <p className="mt-6 text-[11px] text-foreground-muted">
            更新日: <time dateTime={feature.updatedAt}>{feature.updatedAt.replaceAll("-", "/")}</time>　本ページには広告を含みます
          </p>
        </div>
      </section>
    </>
  );
}
