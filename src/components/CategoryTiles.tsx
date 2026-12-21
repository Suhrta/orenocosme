import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/data";

const shortNames: Record<string, string> = {
  "face-wash": "洗顔",
  toner: "化粧水",
  emulsion: "乳液",
  "all-in-one": "オールインワン",
  "bb-cream": "BBクリーム",
  sunscreen: "日焼け止め",
  serum: "美容液",
  "moisturizing-cream": "保湿クリーム",
};

// 宣伝の文字が入っていない商品写真を選んでいる
const imageSlugs: Record<string, string> = {
  "face-wash": "nile-face-wash",
  toner: "dinomen-lotion",
  emulsion: "magnifique-milk",
  "all-in-one": "lissage-men-maintainer",
  "bb-cream": "retouch-bb-cream",
  sunscreen: "lab-series-defense-lotion",
  serum: "labseries-serum",
  "moisturizing-cream": "muji-aging-care-cream",
};

/** カテゴリ別ランキングへの写真付きリンク */
export async function CategoryTiles({ current }: { current?: string }) {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-5 md:gap-6 text-navy">
      {categories
        .filter((cat) => cat.slug !== current)
        .map((cat) => {
          const image = products.find((p) => p.slug === imageSlugs[cat.slug])?.image_url;
          return (
            <Link key={cat.id} href={`/ranking/${cat.slug}`} className="group text-center">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-mist">
                {image && (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 25vw, 230px"
                    className="object-contain p-2 md:p-8 mix-blend-multiply"
                  />
                )}
              </div>
              <span className="mt-2 block text-[9px] min-[360px]:text-[11px] md:text-base font-bold whitespace-nowrap group-hover:underline underline-offset-4">
                {shortNames[cat.slug] ?? cat.name}
              </span>
            </Link>
          );
        })}
    </div>
  );
}
