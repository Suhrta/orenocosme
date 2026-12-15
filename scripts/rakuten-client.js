// 楽天市場商品検索API（2022-06-01 新仕様）クライアント
//
// 重要な注意点（2026年の仕様変更で判明）:
//  - 新エンドポイント openapi.rakuten.co.jp/ichibams/... を使う（旧 app.rakuten.co.jp は廃止）
//  - applicationId(UUID) はクエリ、accessKey(pk_) は accessKey ヘッダーで渡す
//  - 許可ドメイン判定は **Origin ヘッダー** で行われる（Referer ではない）。
//    Node の fetch は Origin を禁止ヘッダーとして落とすため、node:https を使う必要がある。
const https = require("node:https");
const fs = require("node:fs");

const ENDPOINT =
  "https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701";
// ↑ 版（末尾の日付）は楽天側で定期的に廃止される。旧版を呼ぶと
//   400 wrong_parameter "API Configuration not found" が返る（20220601 は 2026年に廃止済み）。
//   同じエラーが出たら https://webservice.rakuten.co.jp/documentation で最新版を確認すること。
const ORIGIN = process.env.RAKUTEN_ORIGIN || "https://oreno-cosme.com";
const UA = "Mozilla/5.0 (orenocosme rakuten importer)";

function httpsGet(url, headers) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { method: "GET", headers }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });
    req.on("error", reject);
    req.end();
  });
}

function normalize(it) {
  const img =
    it.mediumImageUrls?.[0]?.imageUrl ||
    it.smallImageUrls?.[0]?.imageUrl ||
    null;
  return {
    itemCode: it.itemCode,
    name: it.itemName,
    price: it.itemPrice ?? null,
    // 新版APIは 4.83 のように小数2桁で返すが、サイトの表示に合わせて小数1桁に丸める
    reviewAverage: it.reviewAverage ? Math.round(Number(it.reviewAverage) * 10) / 10 : null,
    reviewCount: it.reviewCount ?? null,
    shopName: it.shopName,
    // サムネイルを ~500px に拡大（_ex=WxH をCDNが解釈する）
    imageUrl: img ? img.replace(/\?_ex=\d+x\d+$/, "?_ex=500x500") : null,
    // 楽天の画像は最大3枚。広告画像が多いので image-check.js で使える1枚を選ぶ
    imageUrls: (it.mediumImageUrls ?? [])
      .map((x) => x?.imageUrl)
      .filter(Boolean)
      .map((u) => u.replace(/\?_ex=\d+x\d+$/, "?_ex=500x500")),
    itemUrl: it.itemUrl || null,
    affiliateUrl: it.affiliateUrl || it.itemUrl || null,
  };
}

async function searchItems(keyword, { hits = 10, sort = "-reviewCount", itemCode, shopCode, page } = {}) {
  const appId = process.env.RAKUTEN_APP_ID;
  const accessKey = process.env.RAKUTEN_ACCESS_KEY;
  const affId = process.env.RAKUTEN_AFFILIATE_ID;
  if (!appId || !accessKey) {
    throw new Error("RAKUTEN_APP_ID / RAKUTEN_ACCESS_KEY が未設定です");
  }
  const u = new URL(ENDPOINT);
  u.searchParams.set("applicationId", appId);
  if (affId) u.searchParams.set("affiliateId", affId);
  // itemCode 指定時は商品を一意に特定できる（keyword は不要）
  // 注意: itemCode は「shop:数字ID」形式。商品URL中の管理番号（shop/xxxx）とは別物
  if (itemCode) u.searchParams.set("itemCode", itemCode);
  else u.searchParams.set("keyword", keyword);
  if (shopCode) u.searchParams.set("shopCode", shopCode);
  u.searchParams.set("hits", String(hits));
  if (page) u.searchParams.set("page", String(page));
  u.searchParams.set("format", "json");
  if (!itemCode) u.searchParams.set("sort", sort);

  const { status, body } = await httpsGet(u.toString(), {
    Origin: ORIGIN,
    "User-Agent": UA,
    // accessKey はヘッダで渡す（クエリだと URL ごとログに残るため）
    accessKey,
  });
  let json;
  try {
    json = JSON.parse(body);
  } catch {
    throw new Error(`Rakuten API 応答が不正 (HTTP ${status}): ${body.slice(0, 120)}`);
  }
  // エラー形式は2種類ある: { errors: ... } と { error, error_description }
  if (json.error) {
    throw new Error(`Rakuten API error ${status}: ${json.error} (${json.error_description ?? ""})`);
  }
  if (json.errors) {
    throw new Error(`Rakuten API error ${status}: ${JSON.stringify(json.errors)}`);
  }
  return (json.Items || []).map(({ Item }) => normalize(Item));
}

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": UA, Origin: ORIGIN } }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`image HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          fs.writeFileSync(destPath, Buffer.concat(chunks));
          resolve();
        });
      })
      .on("error", reject);
  });
}

module.exports = { searchItems, downloadImage, ORIGIN };
