import type { Metadata } from "next";
import Link from "next/link";
import { features } from "@/lib/features";

export const metadata: Metadata = {
  title: "メンズコスメ特集一覧｜ギフト・季節・プチプラ・定番アイテム",
  description:
    "クリスマスギフト、冬の乾燥対策、1,000円以下のプチプラ、口コミ1,000件超えの定番など、テーマ別にメンズコスメを厳選した特集一覧。",
  alternates: { canonical: "/features" },
};

export default function FeaturesIndexPage() {
  return (
    <>
      <section className="bg-background-secondary py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 font-brush">特集</h1>
          <p className="text-sm text-foreground-muted">テーマ別に選んだメンズコスメ</p>
        </div>
      </section>
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 gap-6">
          {features.map((f) => (
            <Link
              key={f.slug}
              href={`/features/${f.slug}`}
              className="block border border-border rounded-lg p-6 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-3xl" aria-hidden>{f.emoji}</span>
                {f.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-foreground text-white rounded">{f.badge}</span>
                )}
              </div>
              <h2 className="text-base font-bold text-foreground mb-2">{f.shortTitle}</h2>
              <p className="text-sm text-foreground-muted line-clamp-2">{f.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
