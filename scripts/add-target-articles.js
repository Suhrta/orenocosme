// GSCの「あと一歩で1ページ目」クエリを狙った記事を手書きで追加する。
// 本文はスクリプト内に直書き（AI API不使用＝課金なし）。
// 使い方:
//   node scripts/add-target-articles.js            # ドライラン
//   node scripts/add-target-articles.js --commit   # DBへ upsert
require("dotenv").config({ path: ".env.local" });

const { createClient } = require("@supabase/supabase-js");
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const COMMIT = process.argv.includes("--commit");

const ARTICLES = [
  {
    title:
      "メンズメイクブランドおすすめ人気ランキング — BBクリームから始める初心者向けの選び方",
    slug: "mens-makeup-brand-osusume",
    category: "makeup",
    relatedSlugs: ["null-bb-cream", "retouch-bb-cream", "lipps-boy-face-gel"],
    body: `いまや男性の身だしなみとして定着しつつあるメンズメイク。とはいえ「どのブランドを選べばいいのか分からない」という声も多く聞かれます。この記事では、初心者でも取り入れやすい人気メンズメイクブランドと、失敗しない選び方を分かりやすく紹介します。

## メンズメイクブランドの選び方

メンズメイクブランドを選ぶときは、次の3点を意識すると失敗しにくくなります。

- **バレにくい自然な仕上がり**：厚塗り感の出にくい、肌なじみの良いアイテムを選ぶ
- **カバー力と使いやすさのバランス**：初心者はまず1本で完結するBBクリームがおすすめ
- **肌への負担の少なさ**：スキンケア成分を含み、毎日使いやすい処方かどうか

## 人気のメンズメイクブランド

初心者から支持を集めているのが、男性の肌悩みに特化した専門ブランドです。

**NULL（ヌル）** は、メンズコスメの中でもBBクリームの人気が高いブランド。自然な色づきでテカリを抑えながら肌を整えられる点が評価されています。

**RETOUCH（リタッチ）** は、美容師が手がけたブランドで、初めてでも使いやすいと口コミでも好評。**LIPPS BOY（リップスボーイ）** は人気ヘアサロン発のブランドで、フェイスジェルタイプのBBクリームが手軽さで支持されています。

いずれも、少量を薄く伸ばすだけでニキビ跡や青ヒゲの色ムラを目立ちにくくカバーできると期待できます。

## まずはBBクリームから始めよう

メンズメイクの第一歩には、下地・カバー・日焼け対策を1本で担えるBBクリームが最適です。塗りすぎないことが自然に見せるコツ。使い方の基本は[メンズBBクリーム初心者ガイド](/articles/mens-bb-cream-beginners)で詳しく解説しています。

人気アイテムを評価順で比べたい方は、[メンズBBクリームおすすめランキング](/ranking/bb-cream)もあわせてチェックしてみてください。自分の肌色や悩みに合う1本が見つかるはずです。`,
  },
  {
    title:
      "メンズデパコスおすすめ特集 — デパートで買える高級メンズコスメブランドを徹底比較【2026年】",
    slug: "mens-depacos-brand-guide",
    category: "comparison",
    relatedSlugs: [
      "shiseido-men-ultimune",
      "kiehls-ultra-facial-cream",
      "clinique-men-moisturizing-lotion",
    ],
    body: `「デパコス」とは、百貨店（デパート）のコスメカウンターで扱われるハイブランド化粧品のこと。プチプラにはない高い使用感やデザイン性から、大人の男性を中心に人気が高まっています。この記事では、代表的なメンズデパコスブランドと選び方を比較します。

## 主なメンズデパコスブランド

| ブランド | 特徴 | 価格帯 |
| --- | --- | --- |
| SHISEIDO MEN | 資生堂の研究に基づく総合ケア。エイジングケア世代に人気 | 中〜高 |
| THREE for MEN | 天然由来成分にこだわった上質な使用感 | 高 |
| Aesop | 植物由来で香りにも定評のあるスキンケア | 高 |
| KIEHL'S | 保湿クリームなど定番アイテムが充実 | 中〜高 |
| CLINIQUE for MEN | 皮膚科学に基づくシンプルな3ステップ | 中 |
| Lab Series | メンズ専用設計の科学的アプローチ | 中〜高 |

## 高級メンズコスメを選ぶメリット

デパコスは価格こそ上がりますが、次のような魅力があります。

- **使用感・テクスチャーが上質**：伸びや香り、仕上がりに満足しやすい
- **肌悩みに合わせた設計**：乾燥やハリ不足など、大人の肌悩みをケアできる処方が期待できる
- **ギフトにも選ばれる**：デザイン性が高く、自分へのご褒美やプレゼントにも人気

たとえば **SHISEIDO MEN アルティミューン** は美容液として口コミ評価が高く、**キールズのウルトラ フェイシャル クリーム** は保湿の定番として長く支持されています。**クリニーク フォー メン** はシンプルなラインで初めてのデパコスにも向いています。

## 自分に合うブランドの見つけ方

まずは1アイテムから試すのがおすすめ。洗顔や化粧水など毎日使うものから取り入れると、違いを実感しやすくなります。各ブランドの商品や口コミは[ブランド一覧](/brands)から比較できます。評価順で選びたい方は[メンズコスメおすすめランキング](/ranking)もご覧ください。`,
  },
  {
    title:
      "メンズスキンケアブランドの選び方 — 人気ブランドを価格帯・肌悩み別に徹底比較",
    slug: "mens-skincare-brand-comparison",
    category: "comparison",
    relatedSlugs: ["bulk-homme-face-wash", "orbis-mr-wash", "null-face-wash"],
    body: `メンズスキンケアを始めるとき、最初の関門が「どのブランドを選ぶか」。ブランドごとに価格帯も得意分野も異なります。この記事では、人気メンズスキンケアブランドを価格帯と肌悩みの観点から比較し、自分に合う選び方を紹介します。

## 価格帯で選ぶ

| 価格帯 | 代表ブランド | 向いている人 |
| --- | --- | --- |
| プチプラ | ニベアメン / ウーノ / メンズビオレ | まず気軽に始めたい人 |
| ミドル | バルクオム / NULL / ORBIS Mr. | 本格的にケアしたい人 |
| デパコス | SHISEIDO MEN / キールズ / THREE | 上質な使用感を求める人 |

ドラッグストアで買えるプチプラは続けやすさが魅力。一方、**バルクオム** や **NULL**、**ORBIS Mr.** といったメンズ専門ブランドは、洗顔から保湿までライン使いしやすく、肌悩みに合わせて選べるのが強みです。

## 肌悩みで選ぶ

- **テカリ・毛穴が気になる**：皮脂ケアに向いた洗顔が充実したブランド（NULL、オキシーなど）
- **乾燥・かさつき**：保湿力を重視した化粧水・乳液がそろうブランド（バルクオム、キールズなど）
- **エイジングケア**：ハリや年齢肌向けの設計があるブランド（SHISEIDO MEN、ルシードなど）

自分の悩みに合った得意分野を持つブランドを選ぶと、満足度が高まると期待できます。

## まずは洗顔と化粧水から

ブランド選びに迷ったら、まず毎日使う洗顔と化粧水をそろえるのがおすすめです。**バルクオムのTHE FACE WASH**、**ORBIS Mr. ウォッシュ**、**NULL フェイスウォッシュ** などは初めてのライン使いにも選ばれています。

各ブランドの特徴や口コミは[ブランド一覧](/brands)で比較できます。基本の順番は[メンズ洗顔の選び方ガイド](/articles/mens-face-wash-guide)もあわせてどうぞ。`,
  },
];

async function main() {
  console.log(
    `${ARTICLES.length} 記事を処理 ${
      COMMIT ? "【本番: DB upsert】" : "【ドライラン: --commit で実行】"
    }\n`
  );

  // slug 重複チェック
  const { data: existing } = await supabase.from("articles").select("slug");
  const existingSlugs = new Set((existing ?? []).map((a) => a.slug));

  for (const art of ARTICLES) {
    // 関連商品 slug → id
    const { data: prods } = await supabase
      .from("products")
      .select("id, slug")
      .in("slug", art.relatedSlugs);
    const idBySlug = Object.fromEntries((prods ?? []).map((p) => [p.slug, p.id]));
    const relatedIds = art.relatedSlugs.map((s) => idBySlug[s]).filter(Boolean);
    const missing = art.relatedSlugs.filter((s) => !idBySlug[s]);

    const dup = existingSlugs.has(art.slug);
    console.log(`● ${art.slug}  (${art.body.length}文字)`);
    console.log(`  title: ${art.title}`);
    console.log(
      `  category: ${art.category} / 関連商品: [${relatedIds.join(", ")}]${
        missing.length ? ` ⚠未解決slug: ${missing.join(",")}` : ""
      }${dup ? "  ⚠既存slug(上書き)" : ""}`
    );

    if (COMMIT) {
      const { error } = await supabase.from("articles").upsert(
        {
          title: art.title,
          slug: art.slug,
          body: art.body,
          category: art.category,
          related_product_ids: relatedIds,
          published_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      );
      if (error) {
        console.log(`  ERROR: ${error.message}`);
      } else {
        console.log("  ✅ 追加完了");
      }
    }
    console.log("");
  }
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
