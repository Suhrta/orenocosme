// 商品画像が「サイトに載せてよい画像か」を AI（画像を見られる Claude）で判定する。
//
// 楽天の商品画像は広告用に作られたものが多く、次のような画像が混ざる:
//   - タレント・モデルなど人物の顔が写っている（肖像権のリスク）
//   - 「No.1」「ランキング1位」「〇冠」「ベストコスメ受賞」などのバッジ（根拠を示せない実績の主張を代わりに載せてしまう）
//   - クーポン・特典・LINE登録などの販促バナー
// 手や泡だけが写っているもの、商品名や容量の小さな文字が入っているものは OK とする。
//
// 費用: Sonnet 4.6 で 1 画像あたり約 $0.001（3枚から選ぶ場合は 1 商品 約 $0.003）。
const fs = require("node:fs");
const https = require("node:https");
const Anthropic = require("@anthropic-ai/sdk").default;

const MODEL = "claude-sonnet-4-6";
const PRICE_IN = 3 / 1e6;
const PRICE_OUT = 15 / 1e6;
const anthropic = new Anthropic();

function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`image HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      })
      .on("error", reject);
  });
}

function mediaType(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
  if (buf[0] === 0x47 && buf[1] === 0x49) return "image/gif";
  if (buf.slice(8, 12).toString() === "WEBP") return "image/webp";
  return "image/jpeg";
}

const RULES = `判定基準（すべて満たせば ok）:
1. 人物の顔が写っていない（手・指・腕だけなら OK）
2. 「No.1」「1位」「〇冠」「受賞」「ベストコスメ」「殿堂入り」「売上〇〇本突破」などの順位・受賞・実績のバッジや文字が入っていない
3. クーポン・特典・ポイント・LINE登録・期間限定などの販促の文字が主役になっていない
4. この商品（容器・パッケージ）が主役として大きく写っている。付属品（スポンジ等）だけ、シリーズの別商品が並んだもの、「2個セット」「6個セット」の比較、成分や説明文が中心のものは NG
5. 利用者の声・口コミ風の文章、星の評価、使用前後の比較が入っていない
商品名・容量・使い方・特徴の小さな説明文が入っているだけなら OK。`;

/**
 * 画像（URL またはローカルファイルのパス）の配列から、載せてよい最初の 1 枚を選ぶ。
 * 戻り値: { index: number|null, reasons: string[], cost: number }
 */
async function pickImage(sources, productLabel) {
  const imgs = [];
  for (const src of sources.slice(0, 3)) {
    try {
      const small = /^https?:/.test(src) ? src.replace(/\?_ex=\d+x\d+$/, "?_ex=300x300") : src;
      const buf = /^https?:/.test(small) ? await fetchBuffer(small) : fs.readFileSync(small);
      imgs.push(buf);
    } catch {
      imgs.push(null);
    }
  }
  const content = [];
  imgs.forEach((buf, i) => {
    if (!buf) return;
    content.push({ type: "text", text: `画像${i}` });
    content.push({ type: "image", source: { type: "base64", media_type: mediaType(buf), data: buf.toString("base64") } });
  });
  if (!content.length) return { index: null, reasons: ["画像を取得できない"], cost: 0 };
  content.push({
    type: "text",
    text: `メンズコスメ比較サイトの商品ページ（${productLabel}）に載せる画像を選びます。
${RULES}

出力は JSON のみ: {"results": [{"i": 画像番号, "ok": true/false, "reason": "NG の理由を15字以内（OK なら空）"}]}`,
  });
  const res = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 400,
    messages: [{ role: "user", content }],
  });
  const cost = res.usage.input_tokens * PRICE_IN + res.usage.output_tokens * PRICE_OUT;
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return { index: null, reasons: ["判定できない"], cost };
  const results = JSON.parse(m[0]).results ?? [];
  const okOne = results.find((r) => r.ok === true && imgs[r.i]);
  return {
    index: okOne ? okOne.i : null,
    reasons: results.filter((r) => !r.ok).map((r) => `画像${r.i}: ${r.reason}`),
    cost,
  };
}

module.exports = { pickImage };
