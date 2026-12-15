import type { Metadata } from "next";
import Link from "next/link";
import {
  AFFILIATE_AD_DISCLOSURE,
  AMAZON_ASSOCIATE_DISCLOSURE,
} from "@/lib/affiliate";

export const metadata: Metadata = {
  title: "運営者情報・編集方針",
  description:
    "オレのコスメの運営者情報と編集方針です。商品ランキングの決め方、口コミ分析の方法、AIの使い方、情報の更新、広告についての考え方を説明しています。",
};

const siteInfo = [
  { label: "サイト名", value: "オレのコスメ" },
  { label: "URL", value: "https://oreno-cosme.com", isLink: true },
  { label: "運営者", value: "オレのコスメ編集部（個人で運営しています）" },
  { label: "お問い合わせ", value: "contact@oreno-cosme.com" },
];

const policies: { title: string; body: string[] }[] = [
  {
    title: "ランキングの決め方",
    body: [
      "ランキングは、Amazonの口コミ評価（ない場合は楽天市場の口コミ評価）が高い順に並べています。評価が同じ場合は、口コミの件数が多い商品を上にしています。",
      "口コミが少ない商品は評価が偏りやすいため、口コミが10件未満の商品はランキングに入れていません。編集部の好みや紹介料の多さで順位を変えることはありません。",
    ],
  },
  {
    title: "口コミの分析とAIの使い方",
    body: [
      "各商品の「メリット・デメリット」は、@cosme・LIPS・Amazon・楽天市場などで公開されている口コミをAI（Anthropic社のClaude）で調べ、多く見られる意見を要約したものです。編集部が実際に商品を使って書いたものではありません。",
      "肌質・悩み別のおすすめや、AI肌診断の結果も、こうした口コミの傾向と商品情報をもとにAIが判定しています。肌に合うかどうかには個人差があるため、参考情報としてご利用ください。",
      "コラム記事もAIを活用して作成しています。誤りに気づいた場合は、お問い合わせからお知らせください。",
    ],
  },
  {
    title: "情報の更新",
    body: [
      "楽天市場の価格・口コミ評価・口コミ件数は、毎週自動で確認して更新しています。販売が終了した商品ページへのリンクは自動で外し、楽天市場の検索結果へのリンクに切り替えています。",
      "価格は更新時点の参考価格です。実際の販売価格や在庫は、各販売サイトでご確認ください。",
    ],
  },
  {
    title: "表現について",
    body: [
      "化粧品の効果について、医薬品医療機器等法（薬機法）に配慮し、「治る」「必ず効果がある」といった表現は使わず、「期待できる」「ケアできる」といった表現にしています。",
    ],
  },
  {
    title: "誤りを見つけたら",
    body: [
      "商品情報や記事の内容に誤りがあった場合は、確認のうえ修正します。お問い合わせページ、またはメール（contact@oreno-cosme.com）からご連絡ください。",
    ],
  },
];

export default function AboutPage() {
  return (
    <section className="py-10 md:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-10">
          運営者情報・編集方針
        </h1>

        <div className="bg-white rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <tbody>
              {siteInfo.map((item) => (
                <tr key={item.label} className="border-b border-border last:border-b-0">
                  <th className="text-left text-sm font-bold text-foreground bg-background-secondary px-6 py-4 w-1/3 align-top">
                    {item.label}
                  </th>
                  <td className="text-sm text-foreground-muted px-6 py-4">
                    {item.isLink ? (
                      <a
                        href={item.value}
                        className="underline hover:text-foreground transition-colors"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10">
          <h2 className="text-lg font-bold text-foreground mb-3">
            サイトについて
          </h2>
          <p className="text-sm text-foreground-muted leading-relaxed">
            「オレのコスメ」は、メンズコスメに特化した総合ガイドです。AIによるレビュー分析で、あなたに合ったメンズコスメが見つかります。各ECサイトやメーカーの情報をもとに、洗顔料・化粧水・乳液・日焼け止めなど幅広いカテゴリのメンズコスメを紹介しています。
          </p>
        </div>

        <div className="mt-10 scroll-mt-24" id="policy">
          <h2 className="text-lg font-bold text-foreground mb-3">編集方針</h2>
          <p className="text-sm text-foreground-muted leading-relaxed mb-6">
            オレのコスメ編集部は、メンズコスメを選ぶときに「結局どれがいいのか」が早くわかることを目指しています。
            そのために、次の方針で情報をまとめています。
          </p>
          <dl className="space-y-6">
            {policies.map((p) => (
              <div key={p.title}>
                <dt className="text-sm font-bold text-foreground mb-1.5">{p.title}</dt>
                <dd className="text-sm text-foreground-muted leading-relaxed space-y-2">
                  {p.body.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-10 scroll-mt-24" id="affiliate">
          <h2 className="text-lg font-bold text-foreground mb-3">
            アフィリエイトについて
          </h2>
          <p className="text-sm text-foreground-muted leading-relaxed">
            {AMAZON_ASSOCIATE_DISCLOSURE}
          </p>
          <p className="text-sm text-foreground-muted leading-relaxed mt-2">
            {AFFILIATE_AD_DISCLOSURE}
          </p>
          <p className="text-sm text-foreground-muted leading-relaxed mt-2">
            紹介料は商品の購入先（Amazon・楽天市場など）から受け取るもので、メーカーから掲載料や順位の依頼を受けることはありません。
            紹介料の有無や金額によって、ランキングの順位や評価を変えることもありません。
          </p>
        </div>

        <div className="mt-8 text-sm text-foreground-muted">
          <Link
            href="/privacy"
            className="underline hover:text-foreground transition-colors"
          >
            プライバシーポリシーはこちら
          </Link>
        </div>
      </div>
    </section>
  );
}
