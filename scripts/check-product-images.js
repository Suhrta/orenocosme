// 掲載中の商品画像を image-check.js と同じ基準で確認し、問題のある画像を一覧にする。
//
// 使い方:
//   node scripts/check-product-images.js                       # 一覧を表示するだけ（何も変更しない）
//   node scripts/check-product-images.js --unset slug1,slug2   # 指定した商品の image_url を空にする（DB のみ。画像ファイルは git で消す）
//
// 費用: 1 商品あたり約 $0.001（100 商品で $0.1〜0.3）
require("dotenv").config({ path: ".env.local", quiet: true });
const path = require("node:path");
const { createClient } = require("@supabase/supabase-js");
const { pickImage } = require("./image-check");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const unsetArg = process.argv.indexOf("--unset");
const UNSET = unsetArg > 0 ? process.argv[unsetArg + 1].split(",") : null;

async function main() {
  if (UNSET) {
    const { data, error } = await supabase
      .from("products")
      .update({ image_url: null })
      .in("slug", UNSET)
      .select("slug");
    if (error) throw error;
    console.log(`画像を外しました: ${data.map((d) => d.slug).join(", ")}`);
    return;
  }

  const { data: products } = await supabase
    .from("products")
    .select("slug, name, image_url, brands(name)")
    .not("image_url", "is", null)
    .neq("image_url", "")
    .order("slug");
  console.log(`確認する商品: ${products.length} 件（変更はしません）`);

  let cost = 0;
  const ng = [];
  for (const p of products) {
    const src = p.image_url.startsWith("/")
      ? path.join(__dirname, "..", "public", p.image_url)
      : p.image_url;
    try {
      const r = await pickImage([src], `${p.brands?.name ?? ""} ${p.name}`);
      cost += r.cost;
      if (r.index == null) {
        ng.push(p.slug);
        console.log(`NG ${p.slug}: ${r.reasons.join(" / ")}`);
      }
    } catch (e) {
      console.log(`?? ${p.slug}: 判定に失敗 ${e.message}`);
    }
  }
  console.log(`\nNG: ${ng.length} 件 / 費用: $${cost.toFixed(3)}`);
  if (ng.length) console.log(`NG の slug: ${ng.join(",")}`);
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
