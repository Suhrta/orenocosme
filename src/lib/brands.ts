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
