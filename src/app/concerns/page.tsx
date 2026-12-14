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
      className="block border border-border rounded-lg p-5 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <h3 className="text-base font-bold text-foreground">{label}</h3>
        <span className="text-xs text-foreground-muted">{count(k)}商品</span>
      </div>
      <p className="text-xs text-foreground-muted leading-relaxed">{desc}</p>
    </Link>
  );

  return (
    <>
      <section className="bg-background-secondary py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 font-brush">肌質・悩みから探す</h1>
          <p className="text-sm text-foreground-muted">自分の肌質や気になる悩みから、合いそうなメンズコスメを探せます。</p>
        </div>
      </section>
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-foreground mb-4">肌質から探す</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SKIN_TYPE_KEYS.map((k) => (
              <Card key={k} k={k} label={SKIN_TYPES[k].label} desc={SKIN_TYPES[k].desc} />
            ))}
          </div>
        </div>
      </section>
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-foreground mb-4">悩みから探す</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONCERN_KEYS.map((k) => (
              <Card key={k} k={k} label={CONCERNS[k].label} desc={CONCERNS[k].desc} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/diagnosis" className="inline-flex items-center px-6 py-3 bg-foreground text-white text-sm font-medium rounded hover:bg-foreground/90 transition-colors">
              自分の肌質がわからない人は 無料AI肌診断へ
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
