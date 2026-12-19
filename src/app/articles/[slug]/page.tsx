import type { Metadata } from "next";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { notFound } from "next/navigation";
import {
  getArticles,
  getArticleBySlug,
  getProducts,
} from "@/lib/data";
import { autoLinkProducts, findMentionedProducts, findMentionedProductsInOrder } from "@/lib/linking";
import { ArticleSummary } from "@/components/ArticleSummary";
import { formatDate, isDifferentDay } from "@/lib/format";
import { resolvePriceTokens } from "@/lib/priceTokens";
import { features, resolveSection } from "@/lib/features";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 3600;

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(
  props: PageProps<"/articles/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};

  const title = article.seo_title || article.title;
  // 説明文が未指定なら、本文の最初の段落（見出し・区切り線・表を除く）から作る
  const description =
    article.meta_description ||
    resolvePriceTokens(article.body ?? "", await getProducts())
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !/^(#|---|\||!\[)/.test(l))
      .join(" ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`>]/g, "")
      .slice(0, 120);

  return {
    title,
    description,
    // 検索に載せない記事（AI 量産記事の整理で外したもの）
    ...(article.indexed === false && { robots: { index: false, follow: true } }),
    alternates: {
      canonical: `https://oreno-cosme.com/articles/${article.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${title} | オレのコスメ`,
      description,
    },
  };
}

const categoryLabels: Record<string, string> = {
  beginner: "初心者向け",
  skincare: "スキンケア",
  makeup: "メイク",
  age: "年代別",
  comparison: "比較",
  seasonal: "季節",
};

export default async function ArticleDetailPage(
  props: PageProps<"/articles/[slug]">
) {
  const { slug } = await props.params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const [allProducts, allArticles] = await Promise.all([getProducts(), getArticles()]);
  // 本文先頭の「# タイトル」はページの h1 と重複するので外す
  const source = resolvePriceTokens(article.body ?? "", allProducts);
  const body = autoLinkProducts(source.replace(/^\s*#\s+[^\n]*\n+/, ""), allProducts);
  const summaryProducts = findMentionedProductsInOrder(source, allProducts);

  // 目次: 本文の h2 を拾う。見出しの id は行番号から作る（Markdown 描画時も同じ行番号が取れる）
  const toc = body
    .split("\n")
    .map((line, i) => ({ line: i + 1, m: line.match(/^##\s+(.+?)\s*$/) }))
    .filter((x) => x.m)
    .map((x) => ({
      id: `sec-${x.line}`,
      text: x.m![1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, ""),
    }));
  const published = formatDate(article.published_at ?? article.created_at);
  const updated = isDifferentDay(article.updated_at, article.published_at ?? article.created_at)
    ? formatDate(article.updated_at)
    : null;

  // 関連商品: 生成時に指定されたもの＋本文で言及されたもの（最大8件）
  const relatedIds = new Set(article.related_product_ids ?? []);
  const mentioned = findMentionedProducts(source, allProducts);
  const relatedProducts = [
    ...allProducts.filter((p) => relatedIds.has(p.id)),
    ...mentioned.filter((p) => !relatedIds.has(p.id)),
  ].slice(0, 8);

  // 関連する特集: 関連商品を1つ以上含む特集
  const relatedProductIds = new Set(relatedProducts.map((p) => p.id));
  const relatedFeatures = features.filter((f) =>
    f.sections.some((s) => resolveSection(s, allProducts).some((p) => relatedProductIds.has(p.id)))
  ).slice(0, 3);

  // 同じカテゴリの新しい記事
  const moreArticles = allArticles
    .filter((a) => a.slug !== article.slug && a.category === article.category)
    .slice(0, 4);

  const articleUrl = `https://oreno-cosme.com/articles/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.published_at,
    dateModified: article.updated_at ?? article.published_at ?? article.created_at,
    mainEntityOfPage: articleUrl,
    image: "https://oreno-cosme.com/images/hero-bg.png",
    author: {
      "@type": "Organization",
      name: "オレのコスメ編集部",
      url: "https://oreno-cosme.com/about#policy",
    },
    publisher: {
      "@type": "Organization",
      name: "オレのコスメ",
      logo: {
        "@type": "ImageObject",
        url: "https://oreno-cosme.com/icon.png",
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: "https://oreno-cosme.com" },
      { "@type": "ListItem", position: 2, name: "コラム", item: "https://oreno-cosme.com/articles" },
      { "@type": "ListItem", position: 3, name: article.title, item: articleUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="text-xs text-foreground-muted flex items-center gap-1 flex-wrap">
          <Link href="/" className="hover:text-foreground transition-colors">
            トップ
          </Link>
          <span>/</span>
          <Link
            href="/articles"
            className="hover:text-foreground transition-colors"
          >
            コラム
          </Link>
          <span>/</span>
          <span className="text-foreground">{article.title}</span>
        </nav>
      </div>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <header className="mb-8">
          {article.category && (
            <span className="inline-block text-[10px] font-medium tracking-wider px-2 py-1 bg-background-secondary text-foreground-muted rounded mb-3">
              {categoryLabels[article.category] ?? article.category}
            </span>
          )}
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-3 font-brush">
            {article.title}
          </h1>
          <p className="text-sm text-foreground-muted flex flex-wrap gap-x-3">
            {published && <span>公開日: <time dateTime={article.published_at ?? article.created_at}>{published}</time></span>}
            {updated && <span>更新日: <time dateTime={article.updated_at!}>{updated}</time></span>}
            <span>
              作成: オレのコスメ編集部（
              <Link href="/about#policy" className="underline underline-offset-2 hover:text-foreground">編集方針</Link>
              ）
            </span>
          </p>
        </header>

        <ArticleSummary products={summaryProducts} />

        {toc.length >= 3 && (
          <nav aria-labelledby="toc-heading" className="mb-10 bg-background-secondary rounded-lg p-4 sm:p-5">
            <h2 id="toc-heading" className="text-sm font-bold text-foreground mb-2">目次</h2>
            <ol className="space-y-1.5 list-decimal ml-5">
              {toc.map((t) => (
                <li key={t.id} className="text-sm">
                  <a href={`#${t.id}`} className="text-foreground-muted hover:text-foreground hover:underline underline-offset-2">
                    {t.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="prose-custom">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ children, node }) => (
                <h2
                  id={node?.position ? `sec-${node.position.start.line}` : undefined}
                  className="text-xl font-bold text-foreground mt-10 mb-4 font-brush scroll-mt-24"
                >
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-bold text-foreground mt-8 mb-3 font-brush">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-sm text-foreground-muted leading-relaxed mb-4">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="space-y-2 mb-4 ml-4">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="space-y-2 mb-4 ml-4 list-decimal">{children}</ol>
              ),
              li: ({ children }) => (
                <li className="text-sm text-foreground-muted leading-relaxed">
                  {children}
                </li>
              ),
              strong: ({ children }) => (
                <strong className="font-bold text-foreground">{children}</strong>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm border border-border">{children}</table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-background-secondary">{children}</thead>
              ),
              th: ({ children }) => (
                <th className="border border-border px-3 py-2 text-left font-bold text-foreground">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-border px-3 py-2 text-foreground-muted">
                  {children}
                </td>
              ),
              tr: ({ children }) => (
                <tr className="even:bg-background-secondary">{children}</tr>
              ),
              hr: () => <hr className="border-border my-8" />,
              a: ({ href, children }) =>
                href?.startsWith("/") ? (
                  <Link href={href} className="text-foreground font-medium underline underline-offset-2 hover:no-underline">
                    {children}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="nofollow noopener" className="underline underline-offset-2">
                    {children}
                  </a>
                ),
            }}
          >
            {body}
          </Markdown>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-border">
            <h2 className="text-lg font-bold text-foreground mb-6">
              関連商品
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {relatedFeatures.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-foreground mb-4">この記事に関連する特集</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {relatedFeatures.map((f) => (
                <Link
                  key={f.slug}
                  href={`/features/${f.slug}`}
                  className="flex items-center gap-2 border border-border rounded-lg p-3 bg-white hover:shadow-md transition-all"
                >
                  <span className="text-sm font-bold text-foreground leading-snug">{f.shortTitle}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {moreArticles.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-foreground mb-4">あわせて読みたい</h2>
            <ul className="divide-y divide-border border-y border-border">
              {moreArticles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/articles/${a.slug}`} className="block py-3 text-sm text-foreground hover:underline underline-offset-2">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
