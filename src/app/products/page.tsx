import type { Metadata } from "next";
import Link from "next/link";
import {
  getBrands,
  getCategories,
  getFilteredProducts,
} from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { ProductSearchForm } from "@/components/ProductSearchForm";

export const dynamic = "force-dynamic";

const chipClass = (active: boolean) =>
  `shrink-0 px-4 py-2 text-sm rounded-full border transition-colors ${
    active ? "bg-navy text-white border-navy font-bold" : "bg-white text-navy border-border hover:border-navy"
  }`;

export async function generateMetadata(
  props: PageProps<"/products">
): Promise<Metadata> {
  const sp = await props.searchParams;
  const category = typeof sp.category === "string" ? sp.category : null;
  const brand = typeof sp.brand === "string" ? sp.brand : null;
  const q = typeof sp.q === "string" ? sp.q : null;

  const base: Metadata = {
    title: "メンズコスメ商品一覧｜カテゴリ・ブランド・価格帯で検索",
    description:
      "メンズコスメの商品データベース。洗顔料・化粧水・乳液・オールインワン・BBクリーム・日焼け止めなどカテゴリ別に検索。AIレビュー分析つきで比較しやすい。",
  };

  // 検索結果・複合フィルタの組み合わせURLは重複/薄いページなので noindex（クロールはfollow）
  if (q || (category && brand)) {
    return { ...base, robots: { index: false, follow: true } };
  }
  // 単一フィルタは自己正規化、無条件は /products に正規化
  const canonical = category
    ? `/products?category=${category}`
    : brand
      ? `/products?brand=${brand}`
      : "/products";
  return { ...base, alternates: { canonical } };
}

export default async function ProductsPage(props: PageProps<"/products">) {
  const searchParams = await props.searchParams;
  const categorySlug =
    typeof searchParams.category === "string" ? searchParams.category : null;
  const brandSlug =
    typeof searchParams.brand === "string" ? searchParams.brand : null;
  const query =
    typeof searchParams.q === "string" ? searchParams.q : null;

  const [allCategories, allBrands, products] = await Promise.all([
    getCategories(),
    getBrands(),
    getFilteredProducts({ categorySlug, brandSlug, query }),
  ]);

  function buildHref(overrides: {
    category?: string | null;
    brand?: string | null;
  }) {
    const params = new URLSearchParams();
    const cat =
      overrides.category !== undefined ? overrides.category : categorySlug;
    const br = overrides.brand !== undefined ? overrides.brand : brandSlug;
    if (cat) params.set("category", cat);
    if (br) params.set("brand", br);
    if (query) params.set("q", query);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  return (
    <>
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">メンズコスメ 商品一覧</h1>
          <div className="mt-5 max-w-2xl">
            <ProductSearchForm />
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 text-navy">
        <nav aria-label="種類で絞り込む" className="flex md:flex-wrap gap-2 overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0">
          <Link href={buildHref({ category: null })} className={chipClass(!categorySlug)}>すべて</Link>
          {allCategories.map((cat) => (
            <Link key={cat.id} href={buildHref({ category: cat.slug })} className={chipClass(categorySlug === cat.slug)}>
              {cat.name}
            </Link>
          ))}
        </nav>

        {/* key を変えて、ブランドを選んだあとは閉じた状態に戻す */}
        <details key={brandSlug ?? "all"} className="group mt-1 border border-border rounded-lg">
          <summary className="flex items-center justify-between px-4 py-3 text-sm font-bold cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            ブランド：{allBrands.find((b) => b.slug === brandSlug)?.name ?? "すべて"}
            <span aria-hidden="true" className="group-open:rotate-45 transition-transform text-xl leading-none">+</span>
          </summary>
          <div className="flex flex-wrap gap-2 px-4 pb-4">
            <Link href={buildHref({ brand: null })} className={chipClass(!brandSlug)}>すべて</Link>
            {allBrands.map((brand) => (
              <Link key={brand.id} href={buildHref({ brand: brand.slug })} className={chipClass(brandSlug === brand.slug)}>
                {brand.name}
              </Link>
            ))}
          </div>
        </details>

        <p className="mt-6 mb-3 text-[13px] text-foreground-muted">
          {query && `「${query}」の検索結果: `}
          {products.length}件
        </p>
        {products.length === 0 ? (
          <p className="text-center py-20 text-foreground-muted">該当する商品がありません</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
