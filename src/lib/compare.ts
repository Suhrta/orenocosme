// 2商品の比較ページ（/compare/[a]-vs-[b]）の対象ペアを決めるロジック。
// 薄いページの量産を避けるため、各カテゴリのランキング上位 TOP_N 商品どうしだけを対象にする。
// URL は slug の辞書順で正規化し、A-vs-B と B-vs-A が重複しないようにする。

import { getCategories, getRankedProducts } from "./data";
import type { ProductWithRelations } from "./types";
import { effectiveRating } from "./types";
import { tagInfo } from "./tags";

const TOP_N = 4;
const SEP = "-vs-";

export function comparePath(a: string, b: string): string {
  const [x, y] = [a, b].sort();
  return `/compare/${x}${SEP}${y}`;
}

export function parsePair(pair: string): [string, string] | null {
  const i = pair.indexOf(SEP);
  if (i <= 0) return null;
  const a = pair.slice(0, i);
  const b = pair.slice(i + SEP.length);
  if (!a || !b || a === b) return null;
  return [a, b];
}

export type ComparePair = { a: ProductWithRelations; b: ProductWithRelations; key: string };

export async function getComparePairs(): Promise<ComparePair[]> {
  const categories = await getCategories();
  const pairs: ComparePair[] = [];
  for (const c of categories) {
    const top = (await getRankedProducts(c.slug))
      .filter((p) => p.ai_review_pros?.length)
      .slice(0, TOP_N);
    for (let i = 0; i < top.length; i++) {
      for (let j = i + 1; j < top.length; j++) {
        const [a, b] = [top[i], top[j]].sort((x, y) => x.slug.localeCompare(y.slug));
        pairs.push({ a, b, key: `${a.slug}${SEP}${b.slug}` });
      }
    }
  }
  return pairs;
}

/** 比較データから「こんな人には A / B」を自動で組み立てる */
export function buildVerdict(a: ProductWithRelations, b: ProductWithRelations): string[] {
  const lines: string[] = [];
  const name = (p: ProductWithRelations) => `${p.brands?.name ?? ""} ${p.name}`.trim();
  const ra = effectiveRating(a), rb = effectiveRating(b);

  if (a.price != null && b.price != null && a.price !== b.price) {
    const [cheap, pricey] = a.price < b.price ? [a, b] : [b, a];
    const diff = (pricey.price ?? 0) - (cheap.price ?? 0);
    lines.push(`価格を重視するなら「${name(cheap)}」。${name(pricey)}より約${diff.toLocaleString()}円安く、続けやすい価格です。`);
  }
  if (ra.rating != null && rb.rating != null && ra.rating !== rb.rating) {
    const [hi, lo] = ra.rating > rb.rating ? [a, b] : [b, a];
    const hiR = hi === a ? ra : rb, loR = hi === a ? rb : ra;
    lines.push(`口コミ評価を重視するなら「${name(hi)}」（★${hiR.rating}）。${name(lo)}（★${loR.rating}）より評価が高めです。`);
  }
  if ((ra.count ?? 0) !== (rb.count ?? 0)) {
    const [many] = (ra.count ?? 0) > (rb.count ?? 0) ? [a] : [b];
    const cnt = many === a ? ra.count : rb.count;
    if ((cnt ?? 0) >= 100) {
      lines.push(`多くの人が使っている定番を選びたいなら「${name(many)}」。口コミが${(cnt ?? 0).toLocaleString()}件集まっています。`);
    }
  }
  const onlyIn = (xs: string[] | null, ys: string[] | null) =>
    (xs ?? []).filter((t) => !(ys ?? []).includes(t)).map((t) => tagInfo(t)?.label).filter(Boolean);
  for (const [x, y] of [[a, b], [b, a]] as const) {
    const skin = onlyIn(x.skin_types, y.skin_types);
    const concern = onlyIn(x.concerns, y.concerns);
    const who = [
      skin.length ? `${skin.join("・")}の人` : "",
      concern.length ? `${concern.join("・")}が気になる人` : "",
    ].filter(Boolean).join("や、");
    if (who) lines.push(`${who}には「${name(x)}」が向いています。`);
  }
  return lines;
}
