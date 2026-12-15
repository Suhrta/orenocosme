export type Brand = {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  official_url: string | null;
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
};

export type Product = {
  id: number;
  brand_id: number;
  category_id: number;
  name: string;
  slug: string;
  price: number | null;
  volume: string | null;
  image_url: string | null;
  description: string | null;
  ingredients: string | null;
  features: string[] | null;
  affiliate_links: Record<string, string> | null;
  ai_review_pros: string[] | null;
  ai_review_cons: string[] | null;
  amazon_rating: number | null;
  amazon_review_count: number | null;
  rakuten_rating: number | null;
  rakuten_review_count: number | null;
  skin_types: string[];
  concerns: string[];
  updated_at?: string | null;
  seo_title?: string | null;
  meta_description?: string | null;
  created_at: string;
};

export type ProductWithRelations = Product & {
  brands: Brand | null;
  categories: Category | null;
};

// 表示・ランキング用の実効評価。Amazon を優先し、無ければ楽天にフォールバックする。
// （楽天値を amazon_rating に混ぜず、出典を保ったまま扱うためのヘルパー）
export type RatingSource = "amazon" | "rakuten" | null;

export function effectiveRating(p: {
  amazon_rating: number | null;
  amazon_review_count: number | null;
  rakuten_rating: number | null;
  rakuten_review_count: number | null;
}): { rating: number | null; count: number | null; source: RatingSource } {
  if (p.amazon_rating != null) {
    return { rating: p.amazon_rating, count: p.amazon_review_count, source: "amazon" };
  }
  if (p.rakuten_rating != null) {
    return { rating: p.rakuten_rating, count: p.rakuten_review_count, source: "rakuten" };
  }
  return { rating: null, count: null, source: null };
}

export type Article = {
  id: number;
  title: string;
  slug: string;
  body: string | null;
  category: string | null;
  related_product_ids: number[] | null;
  published_at: string | null;
  created_at: string;
  seo_title?: string | null;
  meta_description?: string | null;
  updated_at?: string | null;
  indexed?: boolean;
};
