import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { features } from "@/lib/features";
import { GIFT_UPDATED_AT } from "@/lib/gift";
import { ALL_TAG_KEYS } from "@/lib/tags";
import { getComparePairs } from "@/lib/compare";

const BASE_URL = "https://oreno-cosme.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [
    { data: products },
    { data: categories },
    { data: brands },
    { data: articles },
  ] = await Promise.all([
    supabase.from("products").select("slug, created_at"),
    supabase.from("categories").select("slug"),
    supabase.from("brands").select("slug"),
    supabase
      .from("articles")
      .select("slug, published_at")
      .not("published_at", "is", null)
      .eq("indexed", true),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/ranking`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/gift`,
      lastModified: new Date(GIFT_UPDATED_AT),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/brands`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/diagnosis`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/articles`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const productPages: MetadataRoute.Sitemap = (products ?? []).map((p) => ({
    url: `${BASE_URL}/products/${p.slug}`,
    lastModified: new Date(p.created_at),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // カテゴリは実ページ /ranking/[category] を正規URLとして登録（旧 /products?category= は重複のため不掲載）
  const categoryPages: MetadataRoute.Sitemap = (categories ?? []).map(
    (c) => ({
      url: `${BASE_URL}/ranking/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  const brandPages: MetadataRoute.Sitemap = (brands ?? []).map((b) => ({
    url: `${BASE_URL}/brands/${b.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const articlePages: MetadataRoute.Sitemap = (articles ?? []).map((a) => ({
    url: `${BASE_URL}/articles/${a.slug}`,
    lastModified: a.published_at ? new Date(a.published_at) : new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const featurePages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/features`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...features.map((f) => ({
      url: `${BASE_URL}/features/${f.slug}`,
      lastModified: new Date(f.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  const concernPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/concerns`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...ALL_TAG_KEYS.map((t) => ({
      url: `${BASE_URL}/concerns/${t}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  const comparePages: MetadataRoute.Sitemap = (await getComparePairs()).map((c) => ({
    url: `${BASE_URL}/compare/${c.key}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...featurePages,
    ...concernPages,
    ...comparePages,
    ...productPages,
    ...categoryPages,
    ...brandPages,
    ...articlePages,
  ];
}
