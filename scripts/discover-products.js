// 楽天から「サイトにまだない人気商品」を探し、AI でふるい分けて承認待ちの候補にするスクリプト。
// 毎週 GitHub Actions（discover-products.yml）で実行し、結果を GitHub Issue にする。
//
// 流れ:
//   1. カテゴリごとに「メンズ ○○」で楽天を口コミ数の多い順に検索（無料）
//   2. 既に掲載中・判定済みの楽天商品は除く
//   3. 残りを Claude（Web検索なし）で判定: 顔用スキンケアか / ブランド・正式な商品名・容量 / セットやサンプルでないか
//      （男女兼用は OK。女性専用をうたう商品・ヘアやボディ用品・お試しサイズ・まとめ買いは除外）
//   4. 対象外も含めて product_candidates に記録（同じ商品を毎週判定し直さない）
//   5. 承認待ちの候補ごとに、楽天の画像（最大3枚）から載せてよい1枚を AI で選ぶ（image-check.js）
//   6. 承認待ちの候補を Markdown にして出力（--issue-file で指定したファイルへ）
//
// 使い方:
//   node scripts/discover-products.js                          # ドライラン（判定はするが DB に書かない）
//   node scripts/discover-products.js --commit --issue-file out.md
//   node scripts/discover-products.js --commit --categories serum,bb-cream --issue-file out.md   # カテゴリを絞り、検索語を増やして探す
//   node scripts/discover-products.js --search-only --categories serum   # 楽天の検索だけ（無料・AI 判定なし）
//   node scripts/discover-products.js --rebuild-issue --issue-file out.md   # 検索せず、承認待ちの全候補から Issue 本文を作り直す
//
// 費用: 判定は Sonnet 4.6（Web検索なし）。新しく見つかった商品 1 件あたり約 $0.002。
//       初回は約 300〜400 件で $0.7 前後、以降は毎週の新顔だけなので $0.1 前後。
require("dotenv").config({ path: ".env.local", quiet: true });
const fs = require("node:fs");
const Anthropic = require("@anthropic-ai/sdk").default;
const { createClient } = require("@supabase/supabase-js");
const { searchItems } = require("./rakuten-client");
const { pickImage } = require("./image-check");

const COMMIT = process.argv.includes("--commit");
const issueFileArg = process.argv.indexOf("--issue-file");
const ISSUE_FILE = issueFileArg > 0 ? process.argv[issueFileArg + 1] : null;
const REBUILD = process.argv.includes("--rebuild-issue");
const SEARCH_ONLY = process.argv.includes("--search-only");
const categoriesArg = process.argv.indexOf("--categories");
const ONLY_CATEGORIES = categoriesArg > 0 ? (process.argv[categoriesArg + 1] ?? "").split(",").filter(Boolean) : null;

// --categories で絞ったときに「メンズ ○○」に加えて使う検索語（商品が少ないカテゴリ用）
const EXTRA_KEYWORDS = {
  serum: ["美容液 メンズ 顔", "ナイアシンアミド 美容液", "ビタミンC 美容液", "レチノール 美容液"],
  "moisturizing-cream": ["フェイスクリーム メンズ", "保湿クリーム 顔", "セラミド クリーム 顔"],
  "bb-cream": ["メンズ BBクリーム", "メンズ ファンデーション", "メンズ コンシーラー", "メンズ トーンアップ クリーム"],
};

const MODEL = "claude-sonnet-4-6";
const PRICE_IN = 3 / 1e6; // $/token
const PRICE_OUT = 15 / 1e6;
const RATE_LIMIT_MS = 1200; // 楽天APIは 1 秒 1 回まで
const PAGES = 2; // カテゴリごとに 30件 × 2ページ
const MIN_REVIEWS = 30; // 口コミが少ない商品は候補にしない
const MAX_CANDIDATES = 20; // 1回の Issue に載せる上限（口コミ数の多い順）
const BATCH = 20;
// 顔用コスメではないと題名だけでわかる商品。AI 判定に渡さず費用を抑える（記録もしない）
const NOISE = /帽子|キャップライナー|汗取り|汗止め|白髪|薄毛|ヘアファンデ|シャンプー|トリートメント|ヘアオイル|育毛|ハンドクリーム|ボディクリーム|ボディソープ|サプリ|美顔器/;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const anthropic = new Anthropic();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 楽天の商品URLから「shop/管理番号」部分だけ取り出して比較に使う
function itemKey(url) {
  if (!url) return null;
  const m = decodeURIComponent(url).match(/item\.rakuten\.co\.jp\/([^/?#&]+)\/([^/?#&]+)/);
  return m ? `${m[1]}/${m[2]}` : null;
}

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function buildPrompt(items, categories, brands, existingByCategory) {
  const catList = categories.map((c) => `${c.slug}（${c.name}）`).join(", ");
  const brandList = brands.map((b) => `${b.name}=${b.slug}`).join(", ");
  const existing = Object.entries(existingByCategory)
    .map(([cat, names]) => `${cat}: ${names.join(" / ")}`)
    .join("\n");
  const list = items
    .map(
      (it, i) =>
        `[${i}] 検索カテゴリ=${it.searchCategory} / ¥${it.price} / 口コミ${it.reviewCount}件 / ショップ=${it.shopName}\n    ${it.name.slice(0, 160)}`
    )
    .join("\n");

  return `あなたはメンズコスメ比較サイトの編集者です。楽天市場の商品タイトルを見て、サイトに載せる候補かどうかを判定してください。

【載せる条件（すべて満たすもの）】
- 顔用のスキンケア・ベースメイクで、次のどれかに当てはまる: ${catList}
- 男性向け、または男女どちらでも使える商品。性別の記載がない商品は男女兼用とみなして載せる（「メンズ」の記載がないことを除外理由にしない）。「レディース」「女性用」「母・彼女向け」などと女性だけに向けて明記した商品は除外
- 1つの商品の通常サイズ（お試し・サンプル・トライアル・ミニサイズ、詰め替え用、まとめ買い（×2、3本セット等）、別商品の組み合わせセットは除外）。1つの商品の容量や色を選べるだけのページは単品として扱う
- 「乳液」「ミルク」とある商品は emulsion にする
- ヘアケア・ボディケア・メイク落とし・洗顔用ヘアバンドなどの雑貨は除外
- 既に掲載中の商品と同じものは除外（容量違いも同じ商品とみなす）

【既存ブランド（名前=slug）】同じブランドなら必ずこの slug を使う
${brandList}

【既に掲載中の商品（カテゴリ: 商品名）】
${existing}

【判定する商品】
${list}

【出力】JSON 配列のみ。各要素:
{"i": 番号, "include": true/false, "reason": "除外理由または採用理由を20字以内",
 "brand_name": "ブランドの正式表記", "brand_slug": "英小文字とハイフン", "is_new_brand": true/false,
 "product_name": "ブランド名を除いた正式な商品名（容量・宣伝文句は含めない）",
 "product_slug": "商品名を英語かローマ字にした URL 用の名前（英小文字・数字・ハイフン、ブランド名は含めない。例: face-wash-powder）",
 "category_slug": "上のカテゴリ slug のどれか", "volume": "120g や 150ml（不明なら null）"}
include=false の場合も i と reason は必ず入れる（他は null でよい）。タイトルから読み取れないことを推測で埋めない。`;
}

// 配列の後ろに説明文などが付いても読めるように、まず配列として、だめなら1件ずつ読む
function parseResults(text) {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      // 下の1件ずつの読み取りに進む
    }
  }
  const out = [];
  for (const m of text.matchAll(/\{[^{}]*\}/g)) {
    try {
      out.push(JSON.parse(m[0]));
    } catch {
      // 壊れた要素は飛ばす（その商品は来週また判定される）
    }
  }
  if (!out.length) throw new Error("判定結果の JSON が読めません");
  return out;
}

async function classify(items, ctx) {
  const res = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    messages: [{ role: "user", content: buildPrompt(items, ctx.categories, ctx.brands, ctx.existingByCategory) }],
  });
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const cost = res.usage.input_tokens * PRICE_IN + res.usage.output_tokens * PRICE_OUT;
  return { results: parseResults(text), cost };
}

function issueMarkdown(candidates, categories) {
  const today = new Date().toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
  const newBrands = new Set(candidates.filter((c) => c.is_new_brand).map((c) => c.brand_slug)).size;
  const lines = [
    `楽天で口コミが多いのに、サイトにまだない商品の候補です（${today}時点）。`,
    "",
    "**使い方**: 追加したい商品にチェックを入れて、このIssueを閉じてください。自動で商品ページが作られます。",
    "チェックしなかった候補は「不採用」として記録し、今後は提案しません。",
    "画像は、人物・順位や受賞のバッジ・販促バナーが写っていないものをAIが選んでいます。使える画像がない商品は「（画像なし）」で、画像なしのまま追加されます。",
    "",
    `**費用の目安**: チェック1件につき約$0.25（口コミのWeb検索とメリット・デメリットの作成）。新しいブランドは1つにつき＋約$0.25（ブランド紹介文の作成）。この一覧には新しいブランドが${newBrands}あります。`,
    "",
  ];
  for (const cat of categories) {
    const inCat = candidates.filter((c) => c.category_slug === cat.slug);
    if (!inCat.length) continue;
    lines.push(`### ${cat.name}`);
    for (const c of inCat) {
      const rating = c.review_average != null ? `★${c.review_average}` : "★-";
      lines.push(
        `- [ ] **${c.brand_name} ${c.product_name}**${c.is_new_brand ? "（新ブランド）" : ""}` +
          `${c.volume ? ` ${c.volume}` : ""}${c.image_url ? "" : "（画像なし）"} / ¥${(c.price ?? 0).toLocaleString()} / ${rating}（${(c.review_count ?? 0).toLocaleString()}件） / [楽天で見る](${itemKey(c.item_url) ? `https://item.rakuten.co.jp/${itemKey(c.item_url)}/` : c.item_url}) <!-- cand:${c.product_slug} -->` +
          (c.image_url ? `\n  <img src="${c.image_url.replace(/\?_ex=\d+x\d+$/, "?_ex=128x128")}" width="64" alt="">` : "")
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}

async function rebuildIssue() {
  const [{ data: categories }, { data: pending }] = await Promise.all([
    supabase.from("categories").select("id, slug, name").order("id"),
    supabase.from("product_candidates").select("*").eq("status", "pending").order("review_count", { ascending: false }),
  ]);
  console.log(`承認待ちの候補: ${pending.length} 件`);
  fs.writeFileSync(ISSUE_FILE, pending.length ? issueMarkdown(pending, categories) : "");
}

async function main() {
  if (REBUILD) {
    if (!ISSUE_FILE) throw new Error("--rebuild-issue には --issue-file が必要です");
    return rebuildIssue();
  }
  console.log(COMMIT ? "【本番: 候補を DB に記録】" : "【ドライラン: --commit で記録】");

  const [{ data: categories }, { data: brands }, { data: products }, { data: seen }] = await Promise.all([
    supabase.from("categories").select("id, slug, name").order("id"),
    supabase.from("brands").select("id, slug, name"),
    supabase.from("products").select("slug, name, affiliate_links, brands(name), categories(slug)"),
    supabase.from("product_candidates").select("item_url, product_slug, status"),
  ]);

  const knownKeys = new Set([
    ...products.map((p) => itemKey(p.affiliate_links?.rakuten)).filter(Boolean),
    ...seen.map((c) => itemKey(c.item_url)).filter(Boolean),
  ]);
  const takenSlugs = new Set([
    ...products.map((p) => p.slug),
    ...seen.filter((c) => c.status !== "excluded" && c.product_slug).map((c) => c.product_slug),
  ]);
  const existingByCategory = {};
  for (const p of products) {
    const cat = p.categories?.slug ?? "other";
    (existingByCategory[cat] ??= []).push(`${p.brands?.name ?? ""} ${p.name}`.trim());
  }

  const unknown = (ONLY_CATEGORIES ?? []).filter((s) => !categories.some((c) => c.slug === s));
  if (unknown.length || ONLY_CATEGORIES?.length === 0) {
    throw new Error(`--categories の指定が正しくありません: ${unknown.join(", ") || "（空）"}`);
  }

  // 1. 楽天で検索
  const found = new Map();
  const searches = categories
    .filter((c) => !ONLY_CATEGORIES || ONLY_CATEGORIES.includes(c.slug))
    .flatMap((cat) =>
      [`メンズ ${cat.name}`, ...(ONLY_CATEGORIES ? EXTRA_KEYWORDS[cat.slug] ?? [] : [])].map((keyword) => ({ cat, keyword }))
    );
  for (const { cat, keyword } of searches) {
    for (let page = 1; page <= PAGES; page++) {
      try {
        const items = await searchItems(keyword, { hits: 30, page });
        for (const it of items) {
          const key = itemKey(it.itemUrl);
          if (!key || knownKeys.has(key) || found.has(key)) continue;
          if ((it.reviewCount ?? 0) < MIN_REVIEWS) continue;
          if (NOISE.test(it.name)) continue;
          found.set(key, { ...it, searchCategory: cat.name });
        }
      } catch (e) {
        console.error(`  楽天検索に失敗 (${keyword} p${page}): ${e.message}`);
      }
      await sleep(RATE_LIMIT_MS);
    }
  }
  const items = [...found.values()];
  console.log(`楽天で新たに見つかった商品: ${items.length} 件`);
  if (SEARCH_ONLY) {
    for (const it of items) console.log(`[${it.searchCategory}] 口コミ${it.reviewCount} ¥${it.price} ${it.name.slice(0, 70)}`);
    return;
  }
  if (!items.length) {
    if (ISSUE_FILE) fs.writeFileSync(ISSUE_FILE, "");
    return;
  }

  // 2. AI で判定
  let totalCost = 0;
  const rows = [];
  for (let i = 0; i < items.length; i += BATCH) {
    const batch = items.slice(i, i + BATCH);
    try {
      const { results, cost } = await classify(batch, { categories, brands, existingByCategory });
      totalCost += cost;
      for (const r of results) {
        const it = batch[r.i];
        if (!it) continue;
        // 絞り込み中に見つかった別カテゴリの商品は記録しない（通常の検索でまた判定する）
        if (r.include === true && ONLY_CATEGORIES && !ONLY_CATEGORIES.includes(r.category_slug)) continue;
        const ok =
          r.include === true &&
          categories.some((c) => c.slug === r.category_slug) &&
          r.brand_name &&
          r.product_name &&
          slugify(r.brand_slug);
        const brandSlug = slugify(r.brand_slug);
        const nameSlug = slugify(r.product_slug) || slugify(r.product_name) || it.itemCode.split(":")[1];
        const productSlug = ok ? slugify(`${brandSlug}-${nameSlug}`) : null;
        rows.push({
          item_url: it.itemUrl,
          item_name: it.name.slice(0, 300),
          shop_name: it.shopName,
          price: it.price,
          review_average: it.reviewAverage,
          review_count: it.reviewCount,
          image_url: it.imageUrl,
          image_urls: it.imageUrls?.length ? it.imageUrls : it.imageUrl ? [it.imageUrl] : [],
          affiliate_url: it.affiliateUrl,
          category_slug: ok ? r.category_slug : null,
          brand_name: ok ? r.brand_name : null,
          brand_slug: ok ? brandSlug : null,
          product_name: ok ? r.product_name : null,
          product_slug: productSlug,
          volume: ok ? r.volume || null : null,
          is_new_brand: ok ? !brands.some((b) => b.slug === brandSlug) : false,
          status: ok ? "pending" : "excluded",
          reason: r.reason ?? null,
        });
      }
    } catch (e) {
      console.error(`  判定に失敗（${i}〜）: ${e.message}`);
    }
  }

  // 3. 同じ商品（別ショップの出品）は口コミが最多の1件だけ候補に残す。掲載中・承認待ちと同じ slug も除外。
  rows.sort((a, b) => (b.review_count ?? 0) - (a.review_count ?? 0));
  const picked = new Set();
  for (const r of rows) {
    if (r.status !== "pending") continue;
    if (takenSlugs.has(r.product_slug) || picked.has(r.product_slug)) {
      r.status = "excluded";
      r.reason = "掲載中・候補済みの商品と重複";
    } else {
      picked.add(r.product_slug);
    }
  }
  // 上限を超えた分は記録せず、来週以降にまた判定する（口コミ数の多い順に出していく）
  const pending = rows.filter((r) => r.status === "pending");
  // カテゴリを絞ったときは、1つのカテゴリに偏らないように上限を均等に割る
  const perCategory = ONLY_CATEGORIES ? Math.ceil(MAX_CANDIDATES / ONLY_CATEGORIES.length) : MAX_CANDIDATES;
  const countByCategory = {};
  const candidates = pending
    .filter((r) => (countByCategory[r.category_slug] = (countByCategory[r.category_slug] ?? 0) + 1) <= perCategory)
    .slice(0, ONLY_CATEGORIES ? perCategory * ONLY_CATEGORIES.length : MAX_CANDIDATES);
  const chosen = new Set(candidates.map((r) => r.item_url));
  const overflow = new Set(pending.filter((r) => !chosen.has(r.item_url)).map((r) => r.item_url));
  const toSave = rows.filter((r) => !overflow.has(r.item_url));

  // 4. 候補だけ画像を選ぶ（人物・順位バッジ・販促バナーの画像は使わない）
  for (const c of candidates) {
    try {
      const r = await pickImage(c.image_urls, `${c.brand_name} ${c.product_name}`);
      totalCost += r.cost;
      c.image_url = r.index != null ? c.image_urls[r.index] : null;
      c.image_note = r.index != null ? null : `使える画像なし（${r.reasons.join(" / ")}）`;
    } catch (e) {
      c.image_url = null;
      c.image_note = `画像の判定に失敗: ${e.message}`;
    }
  }
  for (const r of toSave) delete r.image_urls;

  console.log(`判定: 候補 ${candidates.length} 件 / 対象外 ${rows.filter((r) => r.status === "excluded").length} 件 / 来週以降に回す ${overflow.size} 件`);
  console.log(`AI 判定の費用: $${totalCost.toFixed(3)}`);
  for (const c of candidates) {
    console.log(`+ [${c.category_slug}] ${c.brand_name} ${c.product_name}${c.is_new_brand ? "（新ブランド）" : ""} ★${c.review_average}（${c.review_count}件）`);
  }

  if (COMMIT && toSave.length) {
    const { error } = await supabase.from("product_candidates").upsert(toSave, { onConflict: "item_url" });
    if (error) throw error;
  }
  if (ISSUE_FILE) fs.writeFileSync(ISSUE_FILE, candidates.length ? issueMarkdown(candidates, categories) : "");
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
