import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { buildVerdict, comparePath, getComparePairs, parsePair } from "@/lib/compare";
import { effectiveRating } from "@/lib/types";
import type { ProductWithRelations } from "@/lib/types";
import { tagInfo } from "@/lib/tags";
import { buildAmazonUrl, buildRakutenUrl } from "@/lib/affiliate";

export const revalidate = 3600;

export async function generateStaticParams() {
  const pairs = await getComparePairs();
  return pairs.map((p) => ({ pair: p.key }));
}

async function findPair(pair: string) {
  const parsed = parsePair(pair);
  if (!parsed) return null;
  const pairs = await getComparePairs();
  const [x, y] = [...parsed].sort();
  const found = pairs.find((p) => p.a.slug === x && p.b.slug === y);
  return found ? { found, canonical: comparePath(x, y) } : null;
}

const fullName = (p: ProductWithRelations) => `${p.brands?.name ?? ""} ${p.name}`.trim();

export async function generateMetadata(props: PageProps<"/compare/[pair]">): Promise<Metadata> {
  const { pair } = await props.params;
  const r = await findPair(pair);
  if (!r) return {};
  const { a, b } = r.found;
  const title = `${fullName(a)}と${fullName(b)}を比較｜違い・どっちがいい？口コミ・価格で検証`;
  const description = `${fullName(a)}と${fullName(b)}の違いを、価格・口コミ評価・向いている肌質・メリット・デメリットで比較。どっちを選ぶべきか、タイプ別にわかります。`;
  return {
    title,
    description,
    alternates: { canonical: `https://oreno-cosme.com${r.canonical}` },
  };
}

export default async function ComparePage(props: PageProps<"/compare/[pair]">) {
  const { pair } = await props.params;
  const r = await findPair(pair);
  if (!r) notFound();
  if (`/compare/${pair}` !== r.canonical) permanentRedirect(r.canonical);

  const { a, b } = r.found;
  const items = [a, b];
  const verdict = buildVerdict(a, b);
  const category = a.categories;

  const tags = (p: ProductWithRelations, kind: "skin" | "concern") =>
    (kind === "skin" ? p.skin_types : p.concerns)?.map((t) => tagInfo(t)?.label).filter(Boolean).join("・") || "-";

  const rows: { label: string; render: (p: ProductWithRelations) => React.ReactNode }[] = [
    { label: "価格", render: (p) => (p.price != null ? `¥${p.price.toLocaleString()}` : "-") },
    { label: "容量", render: (p) => p.volume ?? "-" },
    {
      label: "口コミ評価",
      render: (p) => {
        const e = effectiveRating(p);
        return e.rating != null ? `★${e.rating}（${(e.count ?? 0).toLocaleString()}件・${e.source === "amazon" ? "Amazon" : "楽天"}）` : "-";
      },
    },
    { label: "向いている肌質", render: (p) => tags(p, "skin") },
    { label: "向いている悩み", render: (p) => tags(p, "concern") },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: "https://oreno-cosme.com" },
      ...(category
        ? [{ "@type": "ListItem", position: 2, name: `${category.name}ランキング`, item: `https://oreno-cosme.com/ranking/${category.slug}` }]
        : []),
      { "@type": "ListItem", position: category ? 3 : 2, name: `${a.name} vs ${b.name}`, item: `https://oreno-cosme.com${r.canonical}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="bg-background-secondary py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-foreground-muted mb-4">
            <Link href="/" className="hover:text-foreground">トップ</Link>
            {category && (
              <>
                <span className="mx-1.5">/</span>
                <Link href={`/ranking/${category.slug}`} className="hover:text-foreground">{category.name}ランキング</Link>
              </>
            )}
          </nav>
          <h1 className="text-xl md:text-3xl font-bold text-foreground leading-snug mb-3">
            {fullName(a)} と {fullName(b)} を比較
          </h1>
          <p className="text-sm text-foreground-muted leading-relaxed">
            どちらも口コミ評価の高い人気の{category?.name ?? "アイテム"}です。価格・口コミ評価・向いている肌質・メリットとデメリットを並べて比べました。
          </p>
        </div>
      </section>

      <section className="py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 md:gap-6">
            {items.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="group text-center">
                <div className="relative aspect-square bg-background-secondary rounded-lg overflow-hidden mb-3">
                  {p.image_url && (
                    <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 768px) 50vw, 400px" className="object-contain p-4" />
                  )}
                </div>
                <p className="text-xs text-foreground-muted">{p.brands?.name}</p>
                <p className="text-sm md:text-base font-bold text-foreground group-hover:underline underline-offset-2">{p.name}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-sm border border-border">
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="even:bg-background-secondary">
                    <th className="w-24 md:w-36 border border-border px-3 py-3 text-left font-bold text-foreground align-top">{row.label}</th>
                    {items.map((p) => (
                      <td key={p.id} className="border border-border px-3 py-3 text-foreground-muted align-top">{row.render(p)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="border border-border px-3 py-3 text-left font-bold text-foreground align-top">メリット</th>
                  {items.map((p) => (
                    <td key={p.id} className="border border-border px-3 py-3 align-top">
                      <ul className="space-y-1.5">
                        {(p.ai_review_pros ?? []).map((x, i) => (
                          <li key={i} className="text-foreground-muted flex gap-1.5"><span className="text-green-600 font-bold">+</span>{x}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr className="bg-background-secondary">
                  <th className="border border-border px-3 py-3 text-left font-bold text-foreground align-top">デメリット</th>
                  {items.map((p) => (
                    <td key={p.id} className="border border-border px-3 py-3 align-top">
                      <ul className="space-y-1.5">
                        {(p.ai_review_cons ?? []).map((x, i) => (
                          <li key={i} className="text-foreground-muted flex gap-1.5"><span className="text-red-600 font-bold">-</span>{x}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="border border-border px-3 py-3 text-left font-bold text-foreground align-top">購入</th>
                  {items.map((p) => (
                    <td key={p.id} className="border border-border px-3 py-3 align-top">
                      <div className="flex flex-col gap-2">
                        <a
                          href={buildAmazonUrl({ keyword: fullName(p), url: p.affiliate_links?.amazon })}
                          target="_blank"
                          rel="sponsored nofollow noopener"
                          className="text-center px-3 py-2 bg-foreground text-white text-xs font-medium rounded hover:bg-foreground/90"
                        >
                          Amazonで見る
                        </a>
                        <a
                          href={buildRakutenUrl({ keyword: fullName(p), url: p.affiliate_links?.rakuten })}
                          target="_blank"
                          rel="sponsored nofollow noopener"
                          className="text-center px-3 py-2 border border-foreground text-foreground text-xs font-medium rounded hover:bg-foreground hover:text-white"
                        >
                          楽天で見る
                        </a>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-foreground-muted mt-2">※ 価格・評価は取得時点のものです。メリット・デメリットは口コミをAIで要約したものです。</p>

          {verdict.length > 0 && (
            <div className="mt-10 border border-border rounded-lg p-5 md:p-6 bg-white">
              <h2 className="text-lg font-bold text-foreground mb-3">結局どっちがいい？</h2>
              <ul className="space-y-2 text-sm text-foreground-muted leading-relaxed">
                {verdict.map((v, i) => (
                  <li key={i} className="flex gap-2"><span className="text-foreground font-bold">✓</span><span>{v}</span></li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {items.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground">
                {p.name}の口コミを詳しく見る →
              </Link>
            ))}
            {category && (
              <Link href={`/ranking/${category.slug}`} className="text-sm px-4 py-2 border border-border rounded-full text-foreground hover:border-foreground">
                {category.name}ランキングを見る →
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
