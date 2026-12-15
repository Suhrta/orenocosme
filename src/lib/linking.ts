// 内部リンクの自動化。
// - 記事本文に出てくる商品名を検出し、商品ページへのリンクに置き換える
// - 商品ページから「この商品が出てくる記事」を逆引きする
//
// 誤リンクを避けるため、検出は「ブランド名＋商品名」の組み合わせか、
// 全商品の中で一意で十分に長い商品名だけを対象にする（「ミルク」「トナー」等は単独では拾わない）。

import type { Article, ProductWithRelations } from "./types";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// 表記ゆれ（半角/全角スペース・スペース無し）を許容
const loose = (s: string) =>
  s.trim().split(/\s+/).map(escape).join("\\s*");

const MIN_STANDALONE_NAME_LENGTH = 8;
const TRAILING_TYPE = /\s+(化粧水|乳液|洗顔料|洗顔|日焼け止め|美容液|クリーム)$/;

type Matcher = { product: ProductWithRelations; re: RegExp };

const matcherCache = new WeakMap<ProductWithRelations[], Matcher[]>();

function buildMatchers(products: ProductWithRelations[]): Matcher[] {
  const cached = matcherCache.get(products);
  if (cached) return cached;

  const nameCounts = new Map<string, number>();
  for (const p of products) nameCounts.set(p.name, (nameCounts.get(p.name) ?? 0) + 1);

  const matchers: Matcher[] = [];
  for (const p of products) {
    const alts: string[] = [];
    const brand = p.brands?.name;
    if (brand) {
      alts.push(`${loose(brand)}\\s*(?:の)?\\s*${loose(p.name)}`);
      // 「THE TONER 化粧水」→「THE TONER」のように末尾の種別名を省いた表記も拾う
      const short = p.name.replace(TRAILING_TYPE, "").trim();
      if (short !== p.name && short.length >= 3) {
        alts.push(`${loose(brand)}\\s*(?:の)?\\s*${loose(short)}`);
      }
    }
    const compact = (x: string) => x.replace(/\s/g, "");
    const isSubstringOfOther = products.some(
      (o) => o.id !== p.id && compact(o.name).includes(compact(p.name))
    );
    if (
      nameCounts.get(p.name) === 1 &&
      !isSubstringOfOther &&
      compact(p.name).length >= MIN_STANDALONE_NAME_LENGTH
    ) {
      // 前に文字が続く場合（「バイタル」＋名前 など）は別商品の一部なので拾わない
      alts.push(`(?<![\\p{L}\\p{N}ー])${loose(p.name)}`);
    }
    if (alts.length === 0) continue;
    matchers.push({ product: p, re: new RegExp(`(?:${alts.join("|")})`, "u") });
  }
  // 長い名前から先に当てる（短い名前が長い名前の一部を食わないように）
  matchers.sort((a, b) => b.product.name.length - a.product.name.length);
  matcherCache.set(products, matchers);
  return matchers;
}

/** テキスト中で言及されている商品を返す（言及順ではなく重複なし） */
export function findMentionedProducts(
  text: string,
  products: ProductWithRelations[]
): ProductWithRelations[] {
  return buildMatchers(products)
    .filter((m) => m.re.test(text))
    .map((m) => m.product);
}

/**
 * テキスト中で言及されている商品を、最初に登場した順に返す。
 * ランキング記事では登場順＝紹介順（1位→2位…）になるため、記事冒頭のまとめに使う。
 */
export function findMentionedProductsInOrder(
  text: string,
  products: ProductWithRelations[]
): ProductWithRelations[] {
  return buildMatchers(products)
    .map((m) => ({ product: m.product, at: text.search(m.re) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((x) => x.product);
}

const MD_LINK = /\[[^\]]*\]\([^)]*\)/g;

/**
 * Markdown 本文の商品名を、各商品につき最初の1回だけ商品ページへのリンクにする。
 * h1 行と既存リンクの中は書き換えない（h2以降の見出しはリンク化してよい）。
 */
export function autoLinkProducts(
  markdown: string,
  products: ProductWithRelations[]
): string {
  const matchers = buildMatchers(products);
  const linked = new Set<number>();

  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*#\s/.test(line)) return line; // h1 だけは書き換えない

      // 既存リンク部分を退避して、それ以外だけを置換対象にする
      const parts: string[] = [];
      let last = 0;
      for (const m of line.matchAll(MD_LINK)) {
        parts.push(line.slice(last, m.index), m[0]);
        last = (m.index ?? 0) + m[0].length;
      }
      parts.push(line.slice(last));

      return parts
        .map((seg, i) => {
          if (i % 2 === 1) return seg; // 既存リンク
          let out = seg;
          for (const { product, re } of matchers) {
            if (linked.has(product.id)) continue;
            const m = out.match(re);
            if (!m || m.index == null) continue;
            // 直前に置換したリンクの中に入り込まないよう、[..](..) 内なら飛ばす
            const before = out.slice(0, m.index);
            if ((before.match(/\[/g)?.length ?? 0) > (before.match(/\]/g)?.length ?? 0)) continue;
            out = `${before}[${m[0]}](/products/${product.slug})${out.slice(m.index + m[0].length)}`;
            linked.add(product.id);
          }
          return out;
        })
        .join("");
    })
    .join("\n");
}

/** 商品が登場する記事（related_product_ids または本文中の言及） */
export function articlesForProduct(
  product: ProductWithRelations,
  articles: Article[],
  products: ProductWithRelations[]
): Article[] {
  const matcher = buildMatchers(products).find((m) => m.product.id === product.id);
  return articles.filter(
    (a) =>
      a.related_product_ids?.includes(product.id) ||
      (matcher != null && a.body != null && matcher.re.test(a.body))
  );
}
