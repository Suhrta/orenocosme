import type { ProductWithRelations } from "./types";

// 男女兼用のブランド。DB に区別が無いためここで持つ。兼用ブランドを DB に追加したらここにも足す。
const UNISEX_BRAND_SLUGS = new Set([
  "aesop",
  "cosrx",
  "curel",
  "doctor-ci-labo",
  "fancl",
  "kiehls",
  "muji",
  "proactiv",
  "yunth",
]);

export function isUnisex(product: ProductWithRelations): boolean {
  return product.brands != null && UNISEX_BRAND_SLUGS.has(product.brands.slug);
}
