// 楽天から商品の価格・評価・レビュー件数を取り直して DB を最新化するスクリプト。
//
// 使い方:
//   node scripts/refresh-rakuten.js                 # ドライラン（変更内容を表示するだけ）
//   node scripts/refresh-rakuten.js --commit        # DB を更新
//   node scripts/refresh-rakuten.js --discover      # 楽天リンク未登録の商品を検索して紐づけ候補を表示
//     ※ discover は別商品・容量違い・セット品を拾いやすい。--commit する前に必ず全件を目視確認すること。
//       （2026-12 の試行では 48 候補中に取り違えが多数あったため反映していない）
//
// 方針（誤った商品で上書きしないこと最優先）:
//  - 通常モード: affiliate_links.rakuten の URL から店舗コードと商品管理番号を取り出し、
//    その店舗内を検索して商品URLが完全一致したものだけを更新する。
//  - 価格が前回から ±50% を超えて変わる場合は、容量違い・セット品の可能性があるので価格は更新しない。
//  - API で見つからず、商品ページも 404 の商品は楽天リンクを外す（サイトは楽天検索リンクにフォールバック）。
//  - 見つかった商品は、変化がなくても product_price_history に1日1行記録する（価格の推移用）。
//  - discover モード: ブランド名と商品名の全トークンが商品タイトルに含まれ、
//    セット・まとめ買いではない候補のうち、レビュー件数が最多のものだけを採用する。
//
// GitHub Actions（.github/workflows/refresh-products.yml）から週1で通常モードを実行する。
require("dotenv").config({ path: ".env.local", quiet: true });

const https = require("node:https");
const { createClient } = require("@supabase/supabase-js");
const { searchItems } = require("./rakuten-client");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const COMMIT = process.argv.includes("--commit");
const DISCOVER = process.argv.includes("--discover");
const RATE_LIMIT_MS = 1200;
const MAX_PRICE_CHANGE = 0.5;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 保存済みの楽天リンクから「店舗コード」と「商品管理番号」を取り出す。
// （API の itemCode は shop:数字ID 形式で、URL の管理番号とは別物なので使えない）
function itemRefFromAffiliateUrl(url) {
  if (!url) return null;
  const m = decodeURIComponent(url).match(/item\.rakuten\.co\.jp\/([^/?#]+)\/([^/?#]+)/);
  return m ? { shop: m[1], manage: m[2] } : null;
}

// 商品ページの HTTP ステータス（リダイレクトは追わない。消えた商品は 404 を返す）
function pageStatus(url) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: "GET", headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
      res.resume();
      resolve(res.statusCode ?? 0);
    });
    req.on("error", () => resolve(0));
    req.setTimeout(15000, () => {
      req.destroy();
      resolve(0);
    });
    req.end();
  });
}

const sameItem = (ref, itemUrl) => {
  const r = itemRefFromAffiliateUrl(itemUrl);
  return r != null && r.shop === ref.shop && r.manage === ref.manage;
};

// 全角→半角・小文字化・空白除去して比較しやすくする
const norm = (s) =>
  (s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・'’"“”()（）［］\[\]【】]/g, "");

const BUNDLE = /(セット|まとめ買い|[2-9]個|[2-9]本|×\s*[2-9]|x\s*[2-9]|詰め替え|つめかえ|詰替|レフィル|refill|サンプル|お試し|トライアル|ミニ)/i;

function isConfidentMatch(product, itemName) {
  const title = norm(itemName);
  const brand = product.brands?.name;
  if (brand && !title.includes(norm(brand))) return false;
  const tokens = product.name.normalize("NFKC").split(/[\s・]+/).filter((t) => t.length >= 2);
  if (!tokens.every((t) => title.includes(norm(t)))) return false;
  if (BUNDLE.test(itemName)) return false;
  return true;
}

function priceUpdate(oldPrice, newPrice) {
  if (newPrice == null) return { price: oldPrice, note: "" };
  if (oldPrice == null) return { price: newPrice, note: "" };
  const change = Math.abs(newPrice - oldPrice) / oldPrice;
  if (change > MAX_PRICE_CHANGE) {
    return { price: oldPrice, note: ` (価格 ¥${newPrice} は変動が大きいため保留)` };
  }
  return { price: newPrice, note: "" };
}

async function refreshTracked(products) {
  const tracked = products
    .map((p) => ({ p, ref: itemRefFromAffiliateUrl(p.affiliate_links?.rakuten) }))
    .filter((x) => x.ref);
  console.log(`楽天リンクあり: ${tracked.length} 商品\n`);

  let updated = 0, unchanged = 0, missing = 0, failed = 0, removed = 0;
  for (const { p, ref } of tracked) {
    try {
      const keyword = `${p.brands?.name ?? ""} ${p.name}`.trim();
      let results = await searchItems(keyword, { shopCode: ref.shop, hits: 30 });
      let item = results.find((r) => sameItem(ref, r.itemUrl));
      if (!item) {
        // 店舗の商品名にブランド名が入っていないことがあるので、商品名だけでも探す
        await sleep(RATE_LIMIT_MS);
        results = await searchItems(p.name, { shopCode: ref.shop, hits: 30 });
        item = results.find((r) => sameItem(ref, r.itemUrl));
      }
      if (!item) {
        // API で見つからない＝商品ページが消えたとは限らないので、実際にページを開いて確かめる。
        // 404 なら販売終了。リンクを外すとサイト側は楽天検索のアフィリエイトリンクに切り替わる。
        const status = await pageStatus(`https://item.rakuten.co.jp/${ref.shop}/${ref.manage}/`);
        if (status === 404) {
          console.log(`x ${p.slug}: 商品ページが404（販売終了）→ 楽天リンクを外して検索リンクに切り替え`);
          if (COMMIT) {
            const links = { ...(p.affiliate_links ?? {}) };
            delete links.rakuten;
            const { error } = await supabase.from("products").update({ affiliate_links: links }).eq("id", p.id);
            if (error) throw error;
          }
          removed++;
        } else {
          console.log(`- ${p.slug}: API では見つからないが商品ページは存在 (HTTP ${status})。リンクはそのまま`);
          missing++;
        }
        continue;
      }
      const { price, note } = priceUpdate(p.price, item.price);
      const next = {
        price,
        rakuten_rating: item.reviewAverage,
        rakuten_review_count: item.reviewCount,
      };
      // 価格の推移用に、変化がなくても毎回記録する（同じ日に2回動いたら上書き）
      if (COMMIT) {
        const { error: histError } = await supabase.from("product_price_history").upsert(
          {
            product_id: p.id,
            recorded_on: new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }),
            price: next.price,
            rakuten_rating: next.rakuten_rating,
            rakuten_review_count: next.rakuten_review_count,
          },
          { onConflict: "product_id,recorded_on" }
        );
        if (histError) console.log(`  価格の記録に失敗: ${histError.message}`);
      }
      const changed =
        next.price !== p.price ||
        next.rakuten_rating !== p.rakuten_rating ||
        next.rakuten_review_count !== p.rakuten_review_count;
      if (!changed) {
        unchanged++;
        continue;
      }
      console.log(
        `~ ${p.slug}: ¥${p.price}→¥${next.price} ★${p.rakuten_rating}→${next.rakuten_rating} (${p.rakuten_review_count}→${next.rakuten_review_count}件)${note}`
      );
      if (COMMIT) {
        const { error } = await supabase.from("products").update(next).eq("id", p.id);
        if (error) throw error;
      }
      updated++;
    } catch (e) {
      console.log(`! ${p.slug}: ${e.message}`);
      failed++;
    } finally {
      await sleep(RATE_LIMIT_MS);
    }
  }
  console.log(
    `\n${COMMIT ? "更新" : "更新予定"}: ${updated} / 変化なし: ${unchanged} / リンク切れ${COMMIT ? "解除" : "解除予定"}: ${removed} / API未検出: ${missing} / 失敗: ${failed}`
  );
  return { failed, ok: updated + unchanged };
}

async function discover(products) {
  const untracked = products.filter((p) => !itemRefFromAffiliateUrl(p.affiliate_links?.rakuten));
  console.log(`楽天リンクなし: ${untracked.length} 商品を検索\n`);

  let matched = 0, none = 0;
  for (const p of untracked) {
    try {
      const keyword = `${p.brands?.name ?? ""} ${p.name}`.trim();
      const results = await searchItems(keyword, { hits: 30 });
      const best = results
        .filter((r) => isConfidentMatch(p, r.name) && r.affiliateUrl)
        .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))[0];
      if (!best) {
        console.log(`  ${p.slug}: 確実な候補なし`);
        none++;
        continue;
      }
      const { price, note } = priceUpdate(p.price, best.price);
      console.log(
        `+ ${p.slug}\n    → ${best.name.slice(0, 70)}\n    ¥${best.price} ★${best.reviewAverage} (${best.reviewCount}件)${note}`
      );
      if (COMMIT) {
        const { error } = await supabase
          .from("products")
          .update({
            price,
            rakuten_rating: best.reviewAverage,
            rakuten_review_count: best.reviewCount,
            affiliate_links: { ...(p.affiliate_links ?? {}), rakuten: best.affiliateUrl },
          })
          .eq("id", p.id);
        if (error) throw error;
      }
      matched++;
    } catch (e) {
      console.log(`! ${p.slug}: ${e.message}`);
    } finally {
      await sleep(RATE_LIMIT_MS);
    }
  }
  console.log(`\n${COMMIT ? "紐づけ" : "紐づけ候補"}: ${matched} / 候補なし: ${none}`);
}

async function main() {
  console.log(COMMIT ? "【本番: DB を更新します】" : "【ドライラン: --commit で反映】");
  const { data: products, error } = await supabase
    .from("products")
    .select("id, slug, name, price, rakuten_rating, rakuten_review_count, affiliate_links, brands(name)")
    .order("id");
  if (error) throw error;

  if (DISCOVER) {
    await discover(products);
  } else {
    const { failed, ok } = await refreshTracked(products);
    // 1件も取得できずに失敗だけがある＝API設定の問題。Actions を失敗させて気づけるようにする
    if (failed > 0 && ok === 0) process.exit(1);
  }
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
