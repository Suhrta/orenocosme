// 商品に肌質（skin_types）・肌悩み（concerns）タグを付けるスクリプト。
//
// 使い方:
//   node scripts/tag-products.js            # ドライラン（タグ未設定の商品だけ判定して表示）
//   node scripts/tag-products.js --commit   # DB に保存
//   node scripts/tag-products.js --all      # 設定済みの商品も判定し直す
//
// 費用目安: Sonnet 4.6 で 10 商品/回、1 回あたり約 $0.02（100 商品で約 $0.2）。
// タグの値は src/lib/tags.ts と一致させること。
require("dotenv").config({ path: ".env.local", quiet: true });

const Anthropic = require("@anthropic-ai/sdk").default;
const { createClient } = require("@supabase/supabase-js");

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const COMMIT = process.argv.includes("--commit");
const ALL = process.argv.includes("--all");
const BATCH = 10;

const SKIN_TYPES = {
  oily: "脂性肌（皮脂が多い・テカりやすい）",
  dry: "乾燥肌（つっぱり・粉ふき）",
  combination: "混合肌（Tゾーンは脂っぽく頬は乾燥）",
  sensitive: "敏感肌（刺激を感じやすい）",
};
const CONCERNS = {
  acne: "ニキビ・肌荒れ",
  pores: "毛穴の開き・黒ずみ・詰まり",
  shine: "テカリ・皮脂",
  dryness: "乾燥",
  aging: "エイジングケア（ハリ・年齢肌）",
  shaving: "ヒゲ剃り後のケア",
  dullness: "くすみ・シミ（美白・日焼け後）",
};

function buildPrompt(items) {
  return `あなたはメンズスキンケアに詳しい編集者です。以下の商品それぞれについて、
「どんな肌質の人に向いているか」と「どんな肌悩みのケアに向いているか」を判定してください。

肌質 (skin_types) の選択肢:
${Object.entries(SKIN_TYPES).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

肌悩み (concerns) の選択肢:
${Object.entries(CONCERNS).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

ルール:
- 商品の特徴・口コミ（メリット/デメリット）・商品名・カテゴリ・あなたの知識をもとに判定する
- 明確に向いているものだけを選ぶ（とりあえず全部、は禁止）。skin_types は1〜3個、concerns は1〜3個
- 「薬用」「アクネ」「ニキビ」→ acne、「敏感肌用」「低刺激」→ sensitive、「アフターシェーブ」→ shaving、
  「エイジング」「ハリ」→ aging、「美白」「しみ対策」→ dullness、「皮脂」「オイルコントロール」→ shine/oily を目安にする
- 日焼け止めは紫外線対策なので dullness を含めてよい
- 選択肢以外の値は使わない

商品:
${JSON.stringify(items, null, 0)}

出力は JSON のみ（説明不要）:
{"<slug>": {"skin_types": ["..."], "concerns": ["..."]}, ...}`;
}

function sanitize(tags) {
  const st = (tags?.skin_types ?? []).filter((t) => t in SKIN_TYPES).slice(0, 3);
  const cs = (tags?.concerns ?? []).filter((t) => t in CONCERNS).slice(0, 3);
  return { skin_types: [...new Set(st)], concerns: [...new Set(cs)] };
}

async function main() {
  console.log(COMMIT ? "【本番: DB に保存】" : "【ドライラン: --commit で保存】");
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, price, skin_types, concerns, ai_review_pros, ai_review_cons, brands(name), categories(name)")
    .order("id");
  if (error) throw error;

  const targets = ALL ? data : data.filter((p) => !p.skin_types?.length && !p.concerns?.length);
  console.log(`対象: ${targets.length} 商品（${Math.ceil(targets.length / BATCH)} 回の API 呼び出し）\n`);

  let inTok = 0, outTok = 0, saved = 0;
  for (let i = 0; i < targets.length; i += BATCH) {
    const chunk = targets.slice(i, i + BATCH);
    const items = chunk.map((p) => ({
      slug: p.slug,
      brand: p.brands?.name,
      name: p.name,
      category: p.categories?.name,
      price: p.price,
      pros: p.ai_review_pros,
      cons: p.ai_review_cons,
    }));

    const res = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: buildPrompt(items) }],
    });
    inTok += res.usage.input_tokens;
    outTok += res.usage.output_tokens;

    const text = res.content.find((b) => b.type === "text")?.text ?? "";
    const json = text.match(/\{[\s\S]*\}/)?.[0];
    let parsed;
    try {
      parsed = JSON.parse(json);
    } catch {
      console.log(`! バッチ ${i / BATCH + 1}: JSON を解析できずスキップ`);
      continue;
    }

    for (const p of chunk) {
      const tags = sanitize(parsed[p.slug]);
      if (!tags.skin_types.length && !tags.concerns.length) {
        console.log(`  ${p.slug}: 判定なし`);
        continue;
      }
      console.log(`  ${p.slug}: 肌質=${tags.skin_types.join(",")} / 悩み=${tags.concerns.join(",")}`);
      if (COMMIT) {
        const { error: upErr } = await supabase.from("products").update(tags).eq("id", p.id);
        if (upErr) console.log(`  ! 保存失敗: ${upErr.message}`);
        else saved++;
      }
    }
  }

  const cost = (inTok * 3 + outTok * 15) / 1_000_000;
  console.log(`\nトークン: 入力 ${inTok} / 出力 ${outTok} → 約 $${cost.toFixed(3)}`);
  if (COMMIT) console.log(`保存: ${saved} 商品`);
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
