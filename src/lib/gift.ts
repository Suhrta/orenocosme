// パートナー向けギフトページ（/gift）の定義。
// 「ギフト向きか」「パッケージの見栄え」は DB に無い情報なので、ここで手動キュレーションする。
// 価格は DB の値を使い、価格帯の振り分けも自動で行う（価格更新でズレないよう、価格や評価の数字は文中に書かない）。

import type { ProductWithRelations } from "./types";

export const GIFT_UPDATED_AT = "2026-12-21";

export type GiftItem = {
  slug: string;
  look: string; // 見た目・質感・洗面台に置いたときの印象
  forWho: string; // どんな男性に向いているか
};

export const giftItems: GiftItem[] = [
  {
    slug: "botchan-flower-moisturizer",
    look: "鮮やかなオレンジにアートのような柄。置くだけで洗面台が明るくなるポンプボトル。",
    forWho: "服や雑貨の色づかいを楽しむ、遊び心のある彼に。シトラス系の香りはしっかりめ。",
  },
  {
    slug: "botchan-forest-toner",
    look: "淡いグリーンの半透明ボトルに、筆で描いたようなライン。インテリアになじむ軽やかさ。",
    forWho: "さっぱりした使い心地が好きで、香りも楽しみたい彼に。",
  },
  {
    slug: "bulk-homme-face-wash",
    look: "白×黒だけのミニマルなパウチ。そろいのデザインの箱も、きちんと感があります。",
    forWho: "モノトーン好きで、まずは洗顔から始めたい彼に。",
  },
  {
    slug: "orbis-mr-lotion",
    look: "くすみグレーの透けるボトルに、小さなロゴだけ。主張しない大人の佇まい。",
    forWho: "香りつきが苦手な彼に。無香料なので好みがわからなくても選びやすい1本。",
  },
  {
    slug: "magnifique-milk",
    look: "すりガラスのような乳白色のボトルと、シルバーのポンプ。清潔感のある見た目。",
    forWho: "しっとりした保湿が好きな彼に。片手で押せるポンプ式。",
  },
  {
    slug: "null-all-in-one-mist",
    look: "白い角形ボトルに黒のスプレー。すっきり立って、場所を取りません。",
    forWho: "スキンケアが面倒な彼に。洗顔後に吹きかけるだけで終わります。",
  },
  {
    slug: "three-men-balancing-stem-jelly-wash",
    look: "ニュアンスのあるグレージュのチューブ。生活感が出ない、落ち着いた色合い。",
    forWho: "天然由来の素材や香りにこだわる彼に。精油の香りはしっかりめ。",
  },
  {
    slug: "astalift-men-lotion",
    look: "黒から深い赤へのグラデーション。夜の洗面台でも目を引く、艶のあるボトル。",
    forWho: "年齢に合わせたケアを始めたい、30代からの彼・夫に。",
  },
  {
    slug: "zigen-all-in-one-gel",
    look: "マットな黒の角形ボトル。香水のように見える、重厚感のある1本。",
    forWho: "黒い小物が好きで、ケアは1本で済ませたい彼に。",
  },
  {
    slug: "aesop-toner",
    look: "薬瓶のような琥珀色のボトルとラベル。置くだけで絵になる、Aesopらしいデザイン。",
    forWho: "インテリアや香りにこだわる彼に。ハーブ系の香りは好みを確かめておくと安心。",
  },
  {
    slug: "shiseido-men-lotion",
    look: "透明なボトルに白いキャップ。飾りのない、上品な佇まい。",
    forWho: "仕事のある日も使いやすい、さっぱり系が好きな彼・夫に。",
  },
  {
    slug: "three-men-lotion",
    look: "スモークブラウンのボトルに白いキャップ。ホテルの洗面台のような雰囲気に。",
    forWho: "持ち物の質感にこだわる、落ち着いた雰囲気の彼に。",
  },
  {
    slug: "andgino-aqua-mois",
    look: "深いロイヤルブルーのスリムなボトル。贈り物らしい華やかさがあります。",
    forWho: "ケアを1本で済ませたい彼に。無香料で、香りの好みを気にせず贈れます。",
  },
  {
    slug: "lab-series-water-lotion",
    look: "くすみブルーの大きめボトル。男性の洗面台になじむ、無骨でクリーンな見た目。",
    forWho: "ベタつきが苦手な彼に。香りは控えめで、毎日たっぷり使えるサイズ。",
  },
  {
    slug: "clinique-men-face-wash",
    look: "メタリックなグレーのチューブ。ジムや出張のポーチに入っていてもさまになります。",
    forWho: "皮脂やテカリが気になる彼に。無香料の洗顔料です。",
  },
  {
    slug: "clinique-men-moisturizing-lotion",
    look: "同じシリーズの洗顔とそろう、渋いグレーのチューブ。並べると統一感が出ます。",
    forWho: "乾燥が気になるけれど、ベタつくのは嫌いな彼・夫に。",
  },
  {
    slug: "shiseido-men-ultimune",
    look: "艶のある黒のボトル。手に取ったときに「いいものをもらった」と伝わる高級感。",
    forWho: "節目の贈り物に。自分ではなかなか買わない、特別な1本を渡したいときに。",
  },
  {
    slug: "labseries-serum",
    look: "深いブルーに黒のポンプ。落ち着いた色で、洗面台に置くと引き締まります。",
    forWho: "基本のケアはもう続けている、ワンランク上を試したい彼・夫に。",
  },
];

// ページ冒頭に大きく見せる3点
export const giftHeroSlugs = ["three-men-lotion", "botchan-flower-moisturizer", "andgino-aqua-mois"];

export type GiftPriceBand = {
  id: string;
  label: string;
  lead: string;
  match: (price: number) => boolean;
};

export const giftPriceBands: GiftPriceBand[] = [
  {
    id: "price-under-3000",
    label: "3,000円以下",
    lead: "気をつかわせずに渡せる価格帯。付き合いたての彼や、ほかのプレゼントに添えるときにも。",
    match: (price) => price <= 3000,
  },
  {
    id: "price-3000-5000",
    label: "3,000〜5,000円",
    lead: "迷ったらここから。見た目も使い心地も「ちゃんと選んだ」と伝わるブランドがそろいます。",
    match: (price) => price > 3000 && price < 5000,
  },
  {
    id: "price-over-5000",
    label: "5,000円以上",
    lead: "誕生日や記念日に。自分では買わない価格帯だからこそ、特別感が出ます。",
    match: (price) => price >= 5000,
  },
];

export type GiftPersona = {
  id: string;
  label: string;
  heading: string;
  lead: string;
  slugs: string[];
};

export const giftPersonaGroups: { label: string; personas: GiftPersona[] }[] = [
  {
    label: "肌の悩みで選ぶ",
    personas: [
      {
        id: "for-dry",
        label: "乾燥",
        heading: "「顔がカサつく」と言っている彼に",
        lead: "洗顔後のつっぱりや粉ふきが気になる人には、しっとりタイプの保湿アイテムを。",
        slugs: ["orbis-mr-lotion", "magnifique-milk", "clinique-men-moisturizing-lotion"],
      },
      {
        id: "for-shine",
        label: "テカリ",
        heading: "夕方のテカリを気にしている彼に",
        lead: "ベタつきが苦手な人には、さっぱりした使い心地の化粧水が続けやすいです。",
        slugs: ["shiseido-men-lotion", "lab-series-water-lotion", "botchan-forest-toner"],
      },
      {
        id: "for-acne",
        label: "ニキビ",
        heading: "ニキビができやすい彼に",
        lead: "毎日使う洗顔料なら、今のケアを変えずに取り入れやすいです。肌荒れがひどいときや通院中のときは、贈る前に本人に確認を。",
        slugs: ["bulk-homme-face-wash", "three-men-balancing-stem-jelly-wash", "clinique-men-face-wash"],
      },
    ],
  },
  {
    label: "年代で選ぶ",
    personas: [
      {
        id: "for-20s",
        label: "20代",
        heading: "20代の彼に",
        lead: "見た目で気分が上がるものを。スキンケアを始めるきっかけにもなります。",
        slugs: ["botchan-flower-moisturizer", "botchan-forest-toner", "bulk-homme-face-wash"],
      },
      {
        id: "for-30s",
        label: "30代",
        heading: "30代の彼・夫に",
        lead: "乾燥やハリ不足が気になり始める年代。落ち着いた見た目の、少し良いものを。",
        slugs: ["astalift-men-lotion", "shiseido-men-ultimune", "labseries-serum"],
      },
    ],
  },
  {
    label: "ライフスタイルで選ぶ",
    personas: [
      {
        id: "for-busy",
        label: "時短重視",
        heading: "忙しい・面倒くさがりな彼に",
        lead: "洗顔のあと、これ1本で終わるもの。手間が増えないので使い続けてもらいやすいです。",
        slugs: ["null-all-in-one-mist", "zigen-all-in-one-gel", "andgino-aqua-mois"],
      },
      {
        id: "for-stylish",
        label: "こだわり派",
        heading: "持ち物にこだわる彼に",
        lead: "出しっぱなしでもさまになるボトルを。インテリアの一部として喜ばれます。",
        slugs: ["aesop-toner", "three-men-lotion", "botchan-flower-moisturizer"],
      },
    ],
  },
];

export const giftTips: { title: string; body: string }[] = [
  {
    title: "手間が増えないものを",
    body: "スキンケアをしていない彼には、1本で終わるオールインワンか、毎日使う洗顔料を。",
  },
  {
    title: "香りに迷ったら無香料",
    body: "香りは好みが分かれるところ。わからないときは、無香料か香り控えめを選ぶと安心です。",
  },
  {
    title: "洗面台に置きたくなる見た目",
    body: "しまい込まれず、毎日目に入るデザインを。使ってもらえるかどうかが変わります。",
  },
];

export const giftSeasons: {
  name: string;
  when: string;
  body: string;
  link: { href: string; label: string };
}[] = [
  {
    name: "クリスマス",
    when: "12月24日・25日",
    body: "乾燥する季節なので、保湿アイテムが自然に喜ばれる時期。直前は配送が混み合うため、お届け日の確認を忘れずに。",
    link: { href: "/features/christmas-gift-2026", label: "クリスマスギフト特集を見る" },
  },
  {
    name: "バレンタイン",
    when: "2月14日",
    body: "甘いものが得意でない彼にも。チョコレートに3,000円以下の1本を添えるのもおすすめです。",
    link: { href: "#price-under-3000", label: "3,000円以下から選ぶ" },
  },
  {
    name: "誕生日",
    when: "いつもより少し特別に",
    body: "毎日使うものを、ワンランク上に。自分では買わないブランドを選ぶと特別感が出ます。",
    link: { href: "#price-over-5000", label: "5,000円以上から選ぶ" },
  },
  {
    name: "記念日",
    when: "付き合った日・結婚記念日",
    body: "ふたりで使う洗面台に似合うボトルを。見るたびに思い出してもらえる贈り物になります。",
    link: { href: "#for-stylish", label: "見た目にこだわって選ぶ" },
  },
];

export type ResolvedGiftItem = GiftItem & { product: ProductWithRelations };

/** キュレーションリストを DB の商品と突き合わせる。DB から消えた商品は表示しない。 */
export function resolveGiftItems(all: ProductWithRelations[]): ResolvedGiftItem[] {
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return giftItems.flatMap((item) => {
    const product = bySlug.get(item.slug);
    return product ? [{ ...item, product }] : [];
  });
}
