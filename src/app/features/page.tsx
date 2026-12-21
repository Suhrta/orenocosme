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
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">特集</h1>
        </div>
      </section>

      <section className="py-8 md:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 gap-3">
          <Link
            href="/gift"
            className="block border border-border rounded-lg p-5 bg-white hover:border-navy transition-colors"
          >
            <span className="inline-block mb-2 text-[10px] font-bold px-2 py-0.5 bg-navy text-white rounded">ギフト</span>
            <h2 className="text-lg font-black text-navy leading-snug">彼氏・夫へのスキンケアプレゼント</h2>
          </Link>
          {features.map((f) => (
            <Link
              key={f.slug}
              href={`/features/${f.slug}`}
              className="block border border-border rounded-lg p-5 bg-white hover:border-navy transition-colors"
            >
              {f.badge && (
                <span className="inline-block mb-2 text-[10px] font-bold px-2 py-0.5 bg-navy text-white rounded">{f.badge}</span>
              )}
              <h2 className="text-lg font-black text-navy leading-snug">{f.shortTitle}</h2>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
