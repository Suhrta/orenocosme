import type { ProductWithRelations } from "./types";

// ブランドの対象。DB に区別が無いためここで持つ。
// 許可リスト方式: ここに無いブランドは「未分類」とし、メンズ限定の枠（TOP3・総合ランキング）には出さない。
const BRAND_AUDIENCE: Record<string, "mens" | "unisex"> = {
  "acne-barrier": "mens",
  "and-gino": "mens",
  "astalift-men": "mens",
  botchan: "mens",
  "bulk-homme": "mens",
  "clinique-for-men": "mens",
  "dhc-for-men": "mens",
  dinomen: "mens",
  dism: "mens",
  gatsby: "mens",
  "holo-bell": "mens",
  "lab-series": "mens",
  leamens: "mens",
  "lipps-boy": "mens",
  "lissage-men": "mens",
  lucido: "mens",
  magnifique: "mens",
  "melano-cc-men": "mens",
  "mens-biore": "mens",
  nile: "mens",
  "nivea-men": "mens",
  "null-cosme": "mens",
  "orbis-mr": "mens",
  oxy: "mens",
  "quattro-botanico": "mens",
  retouch: "mens",
  "shiseido-men": "mens",
  "three-for-men": "mens",
  ulos: "mens",
  uno: "mens",
  zigen: "mens",
  aesop: "unisex",
  cosrx: "unisex",
  curel: "unisex",
  "doctor-ci-labo": "unisex",
  fancl: "unisex",
  kiehls: "unisex",
  muji: "unisex",
  proactiv: "unisex",
  yunth: "unisex",
};

const audience = (product: ProductWithRelations) => BRAND_AUDIENCE[product.brands?.slug ?? ""];

export const isMens = (product: ProductWithRelations): boolean => audience(product) === "mens";
export const isUnisex = (product: ProductWithRelations): boolean => audience(product) === "unisex";

// ブランド名の別の書き方（カタカナ読み・英字）。DB のブランド名は英字かカタカナの片方だけなので、検索で両方を拾えるようにする。
const BRAND_ALIASES: Record<string, string[]> = {
  "acne-barrier": ["acne barrier", "アクネバリア"],
  aesop: ["イソップ"],
  "and-gino": ["アンドジーノ", "アンドギノ", "andgino", "gino"],
  "astalift-men": ["アスタリフト", "アスタリフトメン"],
  botchan: ["ボッチャン", "ぼっちゃん"],
  "bulk-homme": ["バルクオム", "bulkhomme"],
  "clinique-for-men": ["クリニーク", "クリニークフォーメン"],
  cosrx: ["コスアールエックス"],
  curel: ["curel"],
  "dhc-for-men": ["ディーエイチシー"],
  dinomen: ["ディノメン"],
  dism: ["ディズム"],
  "doctor-ci-labo": ["シーラボ", "ci labo", "cilabo", "dr.ci:labo", "doctor ci labo"],
  fancl: ["ファンケル"],
  gatsby: ["ギャツビー"],
  "holo-bell": ["ホロベル", "holobell"],
  kiehls: ["キールズ", "kiehls"],
  "lab-series": ["ラボシリーズ", "labseries"],
  leamens: ["リアメンズ"],
  "lipps-boy": ["リップスボーイ", "lippsboy"],
  "lissage-men": ["リサージ", "リサージメン"],
  lucido: ["lucido"],
  magnifique: ["magnifique"],
  "melano-cc-men": ["メラノcc", "melano cc"],
  "mens-biore": ["ビオレ", "biore"],
  muji: ["muji", "ムジ"],
  nile: ["ナイル"],
  "nivea-men": ["ニベア", "nivea"],
  "null-cosme": ["ヌル"],
  "orbis-mr": ["オルビス", "オルビスミスター"],
  oxy: ["オキシー"],
  proactiv: ["proactiv"],
  "quattro-botanico": ["quattro botanico", "クワトロ"],
  retouch: ["リタッチ"],
  "shiseido-men": ["資生堂", "シセイドウ", "資生堂メン"],
  "three-for-men": ["スリー", "スリーフォーメン"],
  ulos: ["ulos"],
  uno: ["ウーノ"],
  yunth: ["ユンス"],
  zigen: ["ジゲン"],
};

/** 検索語の表記ゆれをそろえる（ひらがな→カタカナ、英字は小文字、空白・記号を除く）。 */
export const normalizeSearch = (s: string): string =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s・'’&.:-]/g, "");

/** 検索語が別の書き方に当たるブランドの slug。2文字未満の語は当てない。 */
export function brandSlugsByAlias(keyword: string): string[] {
  const kw = normalizeSearch(keyword);
  if (kw.length < 2) return [];
  return Object.entries(BRAND_ALIASES)
    .filter(([, names]) => names.some((n) => normalizeSearch(n).includes(kw)))
    .map(([slug]) => slug);
}
