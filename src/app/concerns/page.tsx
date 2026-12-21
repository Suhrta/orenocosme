import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/data";
import { CONCERNS, CONCERN_KEYS, SKIN_TYPES, SKIN_TYPE_KEYS } from "@/lib/tags";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "肌質・肌悩みから探すメンズスキンケア｜脂性肌・乾燥肌・ニキビ・毛穴・テカリ",
  description:
    "脂性肌・乾燥肌・混合肌・敏感肌の肌質別、ニキビ・毛穴・テカリ・乾燥・エイジングケア・ヒゲ剃り後などの悩み別に、口コミ評価の高いメンズコスメを探せます。",
  alternates: { canonical: "/concerns" },
};

export default async function ConcernsIndexPage() {
  const products = await getProducts();
  const count = (tag: string) =>
    products.filter((p) => p.skin_types?.includes(tag) || p.concerns?.includes(tag)).length;

  const Card = ({ k, label, desc }: { k: string; label: string; desc: string }) => (
    <Link
      href={`/concerns/${k}`}
      className="block bg-mist border border-mist rounded-lg p-5 hover:border-navy transition-colors"
    >
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <h3 className="text-lg font-black text-navy">{label}</h3>
        <span className="shrink-0 text-xs text-foreground-muted">{count(k)}商品</span>
      </div>
      <p className="text-xs text-foreground-muted leading-relaxed">{desc}</p>
    </Link>
  );

  return (
    <>
      <section className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 md:py-14">
          <h1 className="text-[26px] min-[360px]:text-[30px] md:text-5xl font-black leading-tight">肌質・悩みから探す</h1>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-4">肌質から探す</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SKIN_TYPE_KEYS.map((k) => (
              <Card key={k} k={k} label={SKIN_TYPES[k].label} desc={SKIN_TYPES[k].desc} />
            ))}
          </div>
        </div>
      </section>
      <section className="pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-navy mb-4">悩みから探す</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CONCERN_KEYS.map((k) => (
              <Card key={k} k={k} label={CONCERNS[k].label} desc={CONCERNS[k].desc} />
            ))}
          </div>
          <div className="mt-10">
            <Link href="/diagnosis" className="flex items-center justify-center py-5 bg-cta text-navy text-base md:text-2xl font-black rounded-lg hover:opacity-90 transition-opacity">
              肌質がわからない人は、6問で肌診断
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
