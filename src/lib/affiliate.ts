// アフィリエイトリンク生成の共通モジュール。
// トラッキングID・アフィリエイトIDはここだけで管理し、ページ側にハードコードしないこと。

export const AMAZON_ASSOCIATE_TAG = "orenocosme-22";
export const RAKUTEN_AFFILIATE_ID = "5419daa8.c81c3582.5419daa9.cef22a14";

// Amazonアソシエイト・プログラム運営規約で表示が義務付けられている定型文
export const AMAZON_ASSOCIATE_DISCLOSURE =
  "オレのコスメは、Amazon.co.jpを宣伝しリンクすることによってサイトが紹介料を獲得できる手段を提供することを目的に設定されたアフィリエイトプログラムである、Amazonアソシエイト・プログラムの参加者です。";
// ステマ規制（景品表示法）対応の広告表記
export const AFFILIATE_AD_DISCLOSURE =
  "当サイトは楽天アフィリエイト、A8.net等のアフィリエイトプログラムにも参加しています。本サイトのリンクには広告が含まれます。";

/**
 * 「Amazonで購入」用URLを組み立てる。
 * 優先順位: ASIN直リンク → DB登録URL(affiliate_links.amazon) → 検索結果URL
 * - DB登録URLに tag が無ければ orenocosme-22 を付与
 * - 既に別の tag がある場合は他ASP経由の可能性があるため上書きせず警告のみ
 */
export function buildAmazonUrl({
  keyword,
  asin,
  url,
}: {
  keyword: string;
  asin?: string | null;
  url?: string | null;
}): string {
  if (asin) {
    return `https://www.amazon.co.jp/dp/${encodeURIComponent(asin)}?tag=${AMAZON_ASSOCIATE_TAG}`;
  }

  if (url) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      console.warn(`[affiliate] Amazon URLを解析できないためそのまま使用します: ${url}`);
      return url;
    }
    const existingTag = parsed.searchParams.get("tag");
    if (!existingTag) {
      parsed.searchParams.set("tag", AMAZON_ASSOCIATE_TAG);
      return parsed.toString();
    }
    if (existingTag !== AMAZON_ASSOCIATE_TAG) {
      console.warn(
        `[affiliate] Amazon URLに別のtag(${existingTag})が付いているため上書きせず使用します: ${url}`
      );
    }
    return url;
  }

  return `https://www.amazon.co.jp/s?k=${encodeURIComponent(keyword)}&tag=${AMAZON_ASSOCIATE_TAG}`;
}

/**
 * 「楽天市場で購入」用URLを組み立てる。
 * DB登録URL(affiliate_links.rakuten)があればそれを使い、無ければ楽天検索結果へのアフィリエイトリンクを生成する。
 */
export function buildRakutenUrl({
  keyword,
  url,
}: {
  keyword: string;
  url?: string | null;
}): string {
  if (url) return url;
  const searchUrl = `https://search.rakuten.co.jp/search/mall/${keyword}/`;
  return `https://hb.afl.rakuten.co.jp/ichiba/${RAKUTEN_AFFILIATE_ID}/?pc=${encodeURIComponent(searchUrl)}&link_type=text`;
}
