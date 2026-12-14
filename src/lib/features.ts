// 特集ページの定義。本文・商品の選び方はここだけで管理する。
// 商品は「slug を手で選ぶ」か「条件で自動抽出する」のどちらか。
// 自動抽出の特集は DB の評価・価格が更新されると中身も自動で入れ替わる。

import type { ProductWithRelations } from "./types";
import { effectiveRating } from "./types";

export type FeatureSection = {
  heading: string;
  lead: string;
  // 手動選定: 表示順どおりの slug。notes は商品ごとの一言コメント。
  slugs?: string[];
  notes?: Record<string, string>;
  // 自動抽出: 全商品から条件で選ぶ
  pick?: (all: ProductWithRelations[]) => ProductWithRelations[];
};

export type Feature = {
  slug: string;
  title: string; // ページh1 兼 <title>
  shortTitle: string; // 一覧カード用
  description: string; // meta description
  emoji: string;
  badge?: string; // 「期間限定」など
  intro: string[]; // 段落
  sections: FeatureSection[];
  tips?: { heading: string; items: string[] };
  sources?: { label: string; url: string }[];
  updatedAt: string; // YYYY-MM-DD
};

const reviewCount = (p: ProductWithRelations) => effectiveRating(p).count ?? 0;
const rating = (p: ProductWithRelations) => effectiveRating(p).rating ?? 0;

export const features: Feature[] = [
  {
    slug: "christmas-gift-2026",
    title: "メンズコスメのクリスマスギフト特集2026｜予算別・失敗しないプレゼントの選び方",
    shortTitle: "メンズコスメのクリスマスギフト 予算別",
    description:
      "彼氏・夫・父へのクリスマスプレゼントにメンズコスメを。3,000円以下・6,000円以下・1万円前後の予算別に、口コミ評価の高いスキンケアを厳選。肌質がわからなくても失敗しにくい選び方も解説。",
    emoji: "🎁",
    badge: "12月限定",
    intro: [
      "スキンケアを使う男性が増えたいま、メンズコスメはクリスマスプレゼントの定番になりつつあります。ただ、相手の肌質や好みがわからないと選びにくいのも事実。",
      "この特集では、Amazon・楽天の口コミ評価が高いアイテムを予算別にまとめました。「何を選べばいいかわからない」という方は、下の選び方のコツから読んでみてください。",
    ],
    tips: {
      heading: "失敗しにくいギフトの選び方",
      items: [
        "肌質がわからないなら、刺激が少なく誰でも使いやすい「洗顔料」か「乳液」が無難。",
        "スキンケアをしていない相手には、1本で済む「オールインワン」が続けやすい。",
        "香りの好みは分かれるので、香りが強い商品は避けるか、普段使っている香水の系統に合わせる。",
        "すでに使っているブランドがあるなら、同じブランドのワンランク上のラインを選ぶと喜ばれやすい。",
      ],
    },
    sections: [
      {
        heading: "3,000円以下｜気軽に渡せるプチギフト",
        lead: "職場の同僚やちょっとしたお返しにも使いやすい価格帯。ドラッグストアでは見かけない通販ブランドを選ぶと「わざわざ選んでくれた感」が出ます。",
        slugs: ["orbis-mr-lotion", "botchan-flower-moisturizer", "bulk-homme-face-wash", "magnifique-milk"],
        notes: {
          "orbis-mr-lotion": "口コミ600件超で評価4.4。さっぱりした使い心地で、スキンケア初心者にも渡しやすい。",
          "botchan-flower-moisturizer": "パッケージがおしゃれで、ギフト映えする乳液。",
          "bulk-homme-face-wash": "メンズスキンケアの代表格ブランド。濃密な泡立ちが特徴。",
          "magnifique-milk": "口コミ800件超。KOSÉのメンズラインで、しっとり系の乳液。",
        },
      },
      {
        heading: "6,000円以下｜本命の彼氏・夫に",
        lead: "「ちゃんと選んだ」と伝わる価格帯。デパコスブランドの定番アイテムも入ってきます。",
        slugs: ["kiehls-facial-fuel", "astalift-men-emulsion", "andgino-aqua-mois", "three-men-balancing-stem-jelly-wash", "lab-series-water-lotion"],
        notes: {
          "kiehls-facial-fuel": "キールズのメンズ定番。ひんやりした使用感で、朝のスキンケアにも。",
          "astalift-men-emulsion": "口コミ300件超で評価4.7。エイジングケアを意識し始めた30代以上に。",
          "andgino-aqua-mois": "口コミ1,700件超の人気美容液。1本でケアを済ませたい人向け。",
          "three-men-balancing-stem-jelly-wash": "ジェル状の洗顔料。デパコスらしい香りとテクスチャー。",
          "lab-series-water-lotion": "アメリカ発のメンズ専用ブランド。みずみずしい化粧水。",
        },
      },
      {
        heading: "1万円前後｜特別な人へのデパコスギフト",
        lead: "百貨店ブランドの看板アイテム。自分ではなかなか買わない価格帯だからこそ、ギフトで喜ばれます。",
        slugs: ["shiseido-men-ultimune", "clinique-men-moisturizing-lotion", "labseries-ez-face-lotion", "aesop-facial-hydrating-cream", "kiehls-ultra-facial-cream"],
        notes: {
          "shiseido-men-ultimune": "SHISEIDO MENの看板美容液。評価4.7・口コミ180件超。",
          "clinique-men-moisturizing-lotion": "口コミ1,800件超で評価4.7。迷ったらこれ、という定番の保湿ローション。",
          "labseries-ez-face-lotion": "評価4.7。軽い使い心地の乳液。",
          "aesop-facial-hydrating-cream": "ボトルのデザイン性が高く、洗面所に置いてもさまになる。",
          "kiehls-ultra-facial-cream": "乾燥する冬にぴったりの保湿クリーム。性別問わず使える。",
        },
      },
    ],
    updatedAt: "2026-12-14",
  },
  {
    slug: "winter-dry-skin-care",
    title: "冬の乾燥対策｜メンズ保湿スキンケア特集【粉ふき・つっぱり・ヒゲ剃り後のヒリヒリに】",
    shortTitle: "冬の乾燥対策 メンズ保湿特集",
    description:
      "冬の乾燥で肌が粉をふく・つっぱる・ヒゲ剃り後にヒリヒリする男性へ。化粧水・乳液・保湿クリーム・オールインワンから、口コミ評価の高い保湿アイテムを厳選。冬の正しい保湿の順番も解説。",
    emoji: "❄️",
    badge: "冬",
    intro: [
      "冬は気温と湿度が下がり、暖房でさらに空気が乾くため、一年でいちばん肌が乾燥しやすい季節です。夏と同じさっぱり系のケアのままだと、粉ふきやつっぱり、ヒゲ剃り後のヒリヒリにつながりがちです。",
      "この特集では、冬に足したい保湿アイテムを種類別に紹介します。今のケアに「1つ足す」だけでも違いを感じやすいので、気になるところから取り入れてみてください。",
    ],
    tips: {
      heading: "冬の保湿、ここだけ押さえればOK",
      items: [
        "洗顔はぬるま湯で。熱いお湯は皮脂を落としすぎて乾燥のもとに。",
        "化粧水だけで終わらせず、乳液かクリームで「フタ」をする。",
        "洗顔後・ヒゲ剃り後は、時間を空けずにすぐ保湿する。",
        "面倒ならオールインワン1本でもOK。何もしないよりずっといい。",
      ],
    },
    sections: [
      {
        heading: "保湿クリーム｜乾燥がひどい人の「フタ」に",
        lead: "化粧水や乳液のあとに重ねて、うるおいを逃がしにくくするアイテム。頬や口まわりなど、特に乾く部分だけに使うのもおすすめです。",
        slugs: ["nivea-men-active-age-cream", "uno-vital-cream-perfection", "kiehls-ultra-facial-cream"],
        notes: {
          "nivea-men-active-age-cream": "1,000円台で買えるエイジングケアクリーム。当サイトでもよく見られている人気アイテム。",
          "uno-vital-cream-perfection": "評価4.5。これ1つでも使えるクリームタイプ。",
          "kiehls-ultra-facial-cream": "しっかり保湿したい人向けの定番クリーム。",
        },
      },
      {
        heading: "乳液｜化粧水のあとに足すならコレ",
        lead: "夏は化粧水だけだった人も、冬は乳液を足すのがおすすめ。べたつきが苦手なら軽めのタイプを選びましょう。",
        slugs: ["shiseido-men-emulsion", "orbis-mr-moisture", "bulk-homme-lotion", "magnifique-milk"],
      },
      {
        heading: "化粧水｜たっぷり使えるしっとり系",
        lead: "冬はケチらず量を使うのがポイント。価格が手ごろで、惜しまず使える化粧水を選びました。",
        slugs: ["muji-sensitive-toner", "oxy-moist-lotion", "astalift-men-lotion"],
        notes: {
          "muji-sensitive-toner": "口コミ8,000件超。敏感肌用で、たっぷり使っても続けやすい価格。",
        },
      },
      {
        heading: "オールインワン｜面倒な人はこれ1本",
        lead: "化粧水・乳液を分けるのが面倒なら、オールインワンで保湿をまとめて済ませましょう。",
        slugs: ["muji-all-in-one-gel", "oxy-perfect-moisture", "null-all-in-one-mist"],
      },
    ],
    updatedAt: "2026-12-14",
  },
  {
    slug: "over-1000-reviews",
    title: "口コミ1,000件超え！みんなが使っているメンズコスメ定番特集",
    shortTitle: "口コミ1,000件超えの定番メンズコスメ",
    description:
      "Amazon・楽天で口コミが1,000件以上集まっている、本当に多くの男性に使われているメンズコスメだけを集めました。評価とレビュー数で選ぶ、失敗しにくい定番アイテム一覧。",
    emoji: "👥",
    intro: [
      "口コミの件数は「それだけ多くの人が買って、使い続けている」ことの目安になります。評価が高くても口コミが数件だけの商品より、何千人もの評価が集まっている商品のほうが、自分に合う確率は読みやすいはず。",
      "この特集では、Amazonまたは楽天で口コミが1,000件以上ある商品だけを、口コミの多い順に並べました。データは定期的に更新しています。",
    ],
    sections: [
      {
        heading: "口コミ件数ランキング",
        lead: "迷ったら、まずはこの中から選べば大きな失敗はしにくいはずです。",
        pick: (all) =>
          all
            .filter((p) => reviewCount(p) >= 1000)
            .sort((a, b) => reviewCount(b) - reviewCount(a)),
      },
    ],
    updatedAt: "2026-12-14",
  },
  {
    slug: "under-1000-yen",
    title: "1,000円以下でそろう！プチプラ メンズスキンケア特集",
    shortTitle: "1,000円以下のプチプラ メンズスキンケア",
    description:
      "洗顔・化粧水・乳液・オールインワン・日焼け止めまで、1,000円以下で買えるメンズスキンケアを口コミ評価順に紹介。お金をかけずにスキンケアを始めたい学生・社会人に。",
    emoji: "💰",
    intro: [
      "スキンケアは高いものを使わないと意味がない……ということはありません。大事なのは、毎日続けること。1,000円以下でも口コミ評価の高いアイテムはたくさんあります。",
      "ここでは、価格が1,000円以下の商品をカテゴリ別に、口コミ評価の高い順に並べました。洗顔＋オールインワンの2本なら、合計2,000円以下でスキンケアを始められます。",
    ],
    sections: (
      [
        ["face-wash", "洗顔料"],
        ["toner", "化粧水"],
        ["emulsion", "乳液"],
        ["all-in-one", "オールインワン"],
        ["sunscreen", "日焼け止め"],
      ] as const
    ).map(([cat, label]) => ({
      heading: `${label}｜1,000円以下`,
      lead: "",
      pick: (all: ProductWithRelations[]) =>
        all
          .filter((p) => p.categories?.slug === cat && p.price != null && p.price <= 1000)
          .sort((a, b) => rating(b) - rating(a) || reviewCount(b) - reviewCount(a))
          .slice(0, 6),
    })),
    updatedAt: "2026-12-14",
  },
];

export function getFeature(slug: string): Feature | undefined {
  return features.find((f) => f.slug === slug);
}

export function resolveSection(
  section: FeatureSection,
  all: ProductWithRelations[]
): ProductWithRelations[] {
  if (section.pick) return section.pick(all);
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return (section.slugs ?? [])
    .map((s) => bySlug.get(s))
    .filter((p): p is ProductWithRelations => p != null);
}
