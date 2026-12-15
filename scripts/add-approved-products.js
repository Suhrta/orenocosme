// 候補 Issue でチェックされた商品をサイトに追加するスクリプト。
// Issue が閉じられたときに GitHub Actions（add-approved-products.yml）から実行する。
//
//   - チェックあり → 商品を追加（楽天の価格・評価・画像、メリット・デメリット）。新ブランドならブランドも作る
//   - チェックなし → 「不採用」として記録（今後は提案しない）
//
// 使い方:
//   node scripts/add-approved-products.js issue-body.md                 # ドライラン（何が追加されるか表示）
//   node scripts/add-approved-products.js issue-body.md --commit --summary-file out.md
//
// 費用: 追加1件につき約 $0.20〜0.30（Web検索つきのメリット・デメリット作成）。
//       新ブランド1つにつき約 $0.20〜0.30（Web検索つきのブランド紹介文作成）。
//       肌質タグは別途 tag-products.js（1件あたり $0.001 程度）。
require("dotenv").config({ path: ".env.local", quiet: true });
const fs = require("node:fs");
const path = require("node:path");
const Anthropic = require("@anthropic-ai/sdk").default;
const { createClient } = require("@supabase/supabase-js");
const { downloadImage } = require("./rakuten-client");
const { generateReview } = require("./generate-reviews");

const COMMIT = process.argv.includes("--commit");
const BODY_FILE = process.argv[2];
const summaryArg = process.argv.indexOf("--summary-file");
const SUMMARY_FILE = summaryArg > 0 ? process.argv[summaryArg + 1] : null;
const PUBLIC_DIR = path.join(__dirname, "..", "public");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const anthropic = new Anthropic();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseIssue(body) {
  const checked = [];
  const unchecked = [];
  for (const line of body.split(/\r?\n/)) {
    const m = line.match(/^\s*-\s*\[([ xX])\].*<!--\s*cand:([a-z0-9-]+)\s*-->/);
    if (!m) continue;
    (m[1] === " " ? unchecked : checked).push(m[2]);
  }
  return { checked, unchecked };
}

// ブランド紹介文を Web 検索つきで作る（既存ブランドの紹介文と同じ 60〜90 字程度の調子）
async function describeBrand(brandName, sampleProduct) {
  const prompt = `メンズコスメ比較サイトのブランド一覧に載せる紹介文を作ってください。
Web検索で公式サイトや信頼できる情報を確認し、事実だけを書いてください。

ブランド: ${brandName}
代表的な商品: ${sampleProduct}

条件:
- 60〜90文字の日本語1〜2文。どんな会社・コンセプトのブランドで、どんな商品が特徴かを書く
- 薬機法に注意（「治る」「効果がある」は使わない）。誇張しない
- 「No.1」「売上1位」「日本初」などの順位・実績の主張は、出典をここに示せないので書かない
- 男女兼用ブランドなら、そうわかるように書く

出力はJSONのみ: {"description": "...", "official_url": "公式サイトのURL（確認できなければ null）"}`;
  let messages = [{ role: "user", content: prompt }];
  let res;
  for (;;) {
    res = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
      messages,
    });
    if (res.stop_reason !== "pause_turn") break;
    messages = [
      { role: "user", content: prompt },
      { role: "assistant", content: res.content },
    ];
  }
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("ブランド紹介文の JSON が見つかりません");
  return JSON.parse(m[0]);
}

async function main() {
  if (!BODY_FILE || !fs.existsSync(BODY_FILE)) {
    console.error("使い方: node scripts/add-approved-products.js <issue本文のファイル> [--commit]");
    process.exit(1);
  }
  const { checked, unchecked } = parseIssue(fs.readFileSync(BODY_FILE, "utf8"));
  console.log(`${COMMIT ? "【本番】" : "【ドライラン】"} 追加: ${checked.length} 件 / 不採用: ${unchecked.length} 件`);

  const [{ data: categories }, { data: brands }, { data: candidates }] = await Promise.all([
    supabase.from("categories").select("id, slug, name"),
    supabase.from("brands").select("id, slug, name"),
    supabase
      .from("product_candidates")
      .select("*")
      .in("product_slug", [...checked, ...unchecked])
      .eq("status", "pending"),
  ]);
  const bySlug = new Map(candidates.map((c) => [c.product_slug, c]));
  const brandIds = new Map(brands.map((b) => [b.slug, b.id]));
  const now = new Date().toISOString();

  // 不採用
  if (COMMIT && unchecked.length) {
    const { error } = await supabase
      .from("product_candidates")
      .update({ status: "rejected", decided_at: now })
      .in("product_slug", unchecked)
      .eq("status", "pending");
    if (error) throw error;
  }

  const added = [];
  const failed = [];
  const newBrands = [];
  for (const slug of checked) {
    const c = bySlug.get(slug);
    if (!c) {
      failed.push({ slug, reason: "承認待ちの候補に見つからない（処理済みの可能性）" });
      continue;
    }
    const label = `${c.brand_name} ${c.product_name}`;
    console.log(`\n+ ${label} (${slug})`);
    if (!COMMIT) {
      console.log(`  (dry) ¥${c.price} ★${c.review_average}（${c.review_count}件） ${c.is_new_brand ? "新ブランド" : ""}`);
      added.push({ slug, label });
      continue;
    }
    try {
      const category = categories.find((x) => x.slug === c.category_slug);
      if (!category) throw new Error(`カテゴリがない: ${c.category_slug}`);

      // ブランド（無ければ紹介文つきで作る）
      let brandId = brandIds.get(c.brand_slug);
      if (!brandId) {
        const info = await describeBrand(c.brand_name, c.product_name);
        const { data, error } = await supabase
          .from("brands")
          .insert({ slug: c.brand_slug, name: c.brand_name, description: info.description, official_url: info.official_url })
          .select("id")
          .single();
        if (error) throw error;
        brandId = data.id;
        brandIds.set(c.brand_slug, brandId);
        newBrands.push(c.brand_name);
        console.log(`  ブランド追加: ${c.brand_name} — ${info.description}`);
      }

      // 画像（候補探しの時点で AI が選んだ1枚。使える画像が無ければ null で、画像なしで追加する）
      // リポジトリに保存し、ワークフローがコミットする
      let imagePath = null;
      if (c.image_url) {
        const rel = `/images/products/${category.slug}/${slug}.jpg`;
        const dest = path.join(PUBLIC_DIR, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        try {
          await downloadImage(c.image_url, dest);
          imagePath = rel;
        } catch (e) {
          console.log(`  画像の取得に失敗（画像なしで追加）: ${e.message}`);
        }
      }

      const { pros, cons } = await generateReview(c.brand_name, c.product_name, category.name, c.price);

      const { error } = await supabase.from("products").insert({
        name: c.product_name,
        slug,
        brand_id: brandId,
        category_id: category.id,
        price: c.price,
        volume: c.volume,
        image_url: imagePath,
        rakuten_rating: c.review_average != null ? Math.round(Number(c.review_average) * 10) / 10 : null,
        rakuten_review_count: c.review_count,
        affiliate_links: c.affiliate_url ? { rakuten: c.affiliate_url } : {},
        ai_review_pros: pros,
        ai_review_cons: cons,
      });
      if (error) throw error;
      await supabase.from("product_candidates").update({ status: "added", decided_at: now }).eq("id", c.id);
      added.push({ slug, label });
      console.log(`  追加しました。+ ${pros.join(" / ")}`);
    } catch (e) {
      console.error(`  失敗: ${e.message}`);
      failed.push({ slug, reason: e.message });
      await supabase
        .from("product_candidates")
        .update({ status: "failed", decided_at: now, reason: e.message.slice(0, 200) })
        .eq("id", c.id);
    }
    await sleep(2000);
  }

  const estimate = (added.length + newBrands.length) * 0.25;
  const lines = [
    `### 結果`,
    `- 追加: ${added.length} 件${added.length ? "\n" + added.map((a) => `  - [${a.label}](https://oreno-cosme.com/products/${a.slug})`).join("\n") : ""}`,
    newBrands.length ? `- 新しいブランド: ${newBrands.join("、")}` : null,
    `- 不採用として記録: ${unchecked.length} 件`,
    failed.length ? `- 失敗: ${failed.length} 件\n${failed.map((f) => `  - ${f.slug}: ${f.reason}`).join("\n")}` : null,
    `- API費用の目安: 約$${estimate.toFixed(2)}`,
    "",
    "商品ページはデプロイ後（数分）に表示されます。肌質タグ・ランキングへの反映も自動です。",
  ].filter((x) => x != null);
  console.log("\n" + lines.join("\n"));
  if (SUMMARY_FILE) fs.writeFileSync(SUMMARY_FILE, lines.join("\n"));
  if (failed.length && !added.length) process.exit(1);
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
