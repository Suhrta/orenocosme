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
  badge?: string; // 「期間限定」など
  intro: string[]; // 段落
  sections: FeatureSection[];
  tips?: { heading: string; items: string[] };
  // セクションの後に表示する補足（「避けたいもの」など）
  extraTips?: { heading: string; items: string[] }[];
  // おすすめセット。合計金額は DB の価格から自動計算する。
  sets?: { name: string; lead: string; slugs: string[] }[];
  setsHeading?: string;
  faq?: { q: string; a: string }[];
  sources?: { label: string; url: string }[];
  updatedAt: string; // YYYY-MM-DD
};

const reviewCount = (p: ProductWithRelations) => effectiveRating(p).count ?? 0;
const rating = (p: ProductWithRelations) => effectiveRating(p).rating ?? 0;

export const features: Feature[] = [
  {
    slug: "gift-for-boyfriend",
    title: "彼氏へのプレゼントにメンズコスメ｜タイプ別に選ぶ、喜ばれるスキンケアギフト",
    shortTitle: "彼女から彼氏へ｜タイプ別コスメギフト",
    description:
      "彼氏へのクリスマス・誕生日プレゼントにメンズコスメを贈りたい女性へ。スキンケア未経験・肌荒れが気になる・おしゃれ好き・ヒゲが濃い・30代以降の5タイプ別に、口コミ評価の高いアイテムを紹介。避けたいNGギフトや渡し方のコツも。",
    badge: "ギフト",
    intro: [
      "「彼氏にスキンケアをプレゼントしたいけど、何を選べばいいかわからない」という声はとても多いです。女性向けとちがって、男性は自分の肌質や好みをはっきり言わないことも多く、選びにくいですよね。",
      "そこでこの特集では、価格ではなく「彼氏のタイプ」から選べるようにまとめました。いちばん近いタイプのところを見てみてください。どれもAmazon・楽天で口コミ評価の高いアイテムです。",
    ],
    tips: {
      heading: "迷ったらここだけチェック",
      items: [
        "スキンケアをしていない彼氏には「1本で済むもの」。手間が増えるものは使われなくなりがち。",
        "使っているブランドがわかるなら、同じブランドの別アイテムやワンランク上のラインが安全。",
        "香りは好みが分かれるので、無香料〜香り控えめを選ぶと失敗しにくい。",
        "予算は3,000〜6,000円がいちばん選びやすい価格帯。デパコスなら1万円前後でも特別感が出る。",
      ],
    },
    sections: [
      {
        heading: "スキンケアをしたことがない彼氏に",
        lead: "化粧水・乳液と何本も使うのはハードルが高いので、1本で保湿まで終わる「オールインワン」がいちばん続けやすい選択肢です。",
        slugs: ["null-all-in-one-mist", "uno-cream-perfection", "holo-bell-all-in-one", "muji-all-in-one-gel"],
        notes: {
          "null-all-in-one-mist": "顔に吹きかけるだけのミストタイプ。手が汚れないので面倒くさがりな人にも。口コミ約400件で評価4.4。",
          "uno-cream-perfection": "ドラッグストアでも買える定番のクリームタイプ。気に入ったら自分で買い足しやすい。",
          "holo-bell-all-in-one": "1本で化粧水・乳液・美容液の役割をまとめた薬用タイプ。ギフトらしい価格帯。",
          "muji-all-in-one-gel": "1,000円以下で、ちょっとしたプレゼントに添えやすい。",
        },
      },
      {
        heading: "肌荒れ・ニキビが気になる彼氏に",
        lead: "肌のコンディションが気になっている彼氏には、肌荒れが気になる人向けに作られた「薬用（医薬部外品）」や、刺激をおさえた敏感肌用のアイテムがおすすめです。",
        slugs: ["null-face-wash", "acne-barrier-lotion", "acne-barrier-wash", "muji-sensitive-toner"],
        notes: {
          "null-face-wash": "ニキビケア用の薬用洗顔料。口コミ1,100件超で評価4.3。",
          "acne-barrier-lotion": "メンズの肌荒れケアに特化したブランドの薬用化粧水。評価4.6。",
          "acne-barrier-wash": "上の化粧水と同じシリーズの洗顔料。セットで贈るのも◎。",
          "muji-sensitive-toner": "口コミ8,000件超の敏感肌用化粧水。刺激が気になる人に。",
        },
      },
      {
        heading: "おしゃれ好き・こだわり派の彼氏に",
        lead: "見た目や持ち物にこだわる彼氏には、パッケージのデザインや使い心地まで楽しめるブランドを。洗面所に置いてもさまになるアイテムは、それだけで喜ばれます。",
        slugs: ["aesop-facial-hydrating-cream", "botchan-flower-moisturizer", "three-men-balancing-stem-jelly-wash", "kiehls-facial-fuel"],
        notes: {
          "aesop-facial-hydrating-cream": "オーストラリア発のスキンケアブランド。ボトルのデザインが印象的。",
          "botchan-flower-moisturizer": "鮮やかなボトルが目を引く乳液。評価4.4。",
          "three-men-balancing-stem-jelly-wash": "国産デパコスブランドのジェル洗顔料。",
          "kiehls-facial-fuel": "ニューヨーク発ブランドのメンズ定番。さっぱりした使い心地。",
        },
      },
      {
        heading: "ヒゲが濃い・毎日ヒゲを剃る彼氏に",
        lead: "毎日のヒゲ剃りは肌への負担になりやすいもの。剃ったあとにすぐ使える、低刺激でしっとりタイプの保湿アイテムが役立ちます。",
        slugs: ["quattro-botanical-lotion", "nivea-men-conditioner-extra-care", "muji-sensitive-emulsion"],
        notes: {
          "quattro-botanical-lotion": "化粧水とアフターシェーブを1本にまとめたローション。評価4.3。",
          "nivea-men-conditioner-extra-care": "ヒゲ剃り後の肌になじませるバームタイプ。手ごろな価格。",
          "muji-sensitive-emulsion": "敏感肌用の乳液。剃ったあとの肌に使いやすいシンプル処方。",
        },
      },
      {
        heading: "疲れ顔が気になってきた30代以降の彼氏に",
        lead: "年齢とともに乾燥やハリ不足が気になり始めた彼氏には、エイジングケア（年齢に応じたケア）を意識したアイテムを。自分ではなかなか手を出さないジャンルなので、ギフトにぴったりです。",
        slugs: ["astalift-men-emulsion", "nivea-men-active-age-cream", "shiseido-men-ultimune"],
        notes: {
          "astalift-men-emulsion": "富士フイルムのメンズライン。口コミ300件超で評価4.7。",
          "nivea-men-active-age-cream": "1,000円台で始められるエイジングケアクリーム。",
          "shiseido-men-ultimune": "SHISEIDO MENの看板美容液。特別なギフトに。",
        },
      },
    ],
    extraTips: [
      {
        heading: "避けたほうがいいギフト",
        items: [
          "香りの強いもの：毎日顔につけるものなので、苦手な香りだと使ってもらえません。",
          "使い方が難しいもの：パックや美容機器などは、スキンケアに慣れていない人には負担になりがち。",
          "女性用のコスメ：悪くはないものの、男性は皮脂が多い人も多く、重たく感じることがあります。",
          "大容量すぎるもの：合わなかったときに使い切れず、気をつかわせてしまいます。",
        ],
      },
      {
        heading: "渡すときのひとこと例",
        items: [
          "「最近乾燥するって言ってたから、使ってみて」",
          "「これ1本で終わるから、お風呂上がりにつけるだけでいいよ」",
          "「口コミがすごく良かったから、一緒に使ってみたくて」",
        ],
      },
    ],
    faq: [
      {
        q: "スキンケアをしていない彼氏にコスメを贈ったら迷惑じゃない？",
        a: "1本で済むオールインワンなど、手間が増えないものを選べば受け取ってもらいやすいです。「肌のために」より「乾燥する季節だから」のように、気づかいとして伝えるのがおすすめです。",
      },
      {
        q: "予算はどれくらいが相場？",
        a: "日常的に使うスキンケアなら3,000〜6,000円前後が選びやすい価格帯です。誕生日やクリスマスの特別なギフトなら、1万円前後のデパコスも喜ばれます。",
      },
      {
        q: "彼氏の肌質がわからないときは？",
        a: "敏感肌用や低刺激をうたったアイテム、または洗顔料のように肌質の影響を受けにくいアイテムを選ぶと失敗しにくいです。",
      },
    ],
    updatedAt: "2026-12-15",
  },
  {
    slug: "mens-skincare-beginner",
    title: "メンズスキンケア初級編｜何から買えばいい？始め方・順番・最初のおすすめセット",
    shortTitle: "メンズスキンケア初級編｜何から始める？",
    description:
      "メンズスキンケアを始めたいけど何から買えばいいかわからない初心者向けガイド。洗顔→保湿→日焼け止めの基本3ステップと順番、各ステップのおすすめ、1,000円台から始められる最初のセットを紹介。",
    badge: "初心者向け",
    intro: [
      "「スキンケアを始めたいけど、何を買えばいいかわからない」。そんな人に向けて、最低限そろえるべきアイテムと使う順番をまとめました。",
      "結論から言うと、メンズスキンケアの基本は「洗う → うるおす → 守る」の3ステップだけ。最初から高いものをそろえる必要はなく、1,000円台からでも始められます。",
    ],
    tips: {
      heading: "基本の3ステップ（この順番で使う）",
      items: [
        "STEP1 洗う：洗顔料で汚れや余分な皮脂を落とす（朝・夜）",
        "STEP2 うるおす：化粧水 → 乳液の順で保湿する。面倒ならオールインワン1本でもOK（朝・夜）",
        "STEP3 守る：日焼け止めで紫外線から肌を守る（朝・外出前）",
      ],
    },
    sections: [
      {
        heading: "STEP1 洗顔料｜まずはここから",
        lead: "スキンケアの土台になるのが洗顔。ボディソープで顔を洗っている人は、洗顔料に変えるだけでも大きな一歩です。よく泡立てて、こすらずに洗うのがコツ。",
        slugs: ["nivea-men-face-wash", "muji-mild-face-wash", "orbis-mr-wash"],
        notes: {
          "nivea-men-face-wash": "440円で口コミ3,000件超。まず試すならこれ。",
          "muji-mild-face-wash": "マイルドな洗い心地。乾燥しやすい人に。",
          "orbis-mr-wash": "口コミ1,300件超で評価4.4。少し良いものを使いたい人に。",
        },
      },
      {
        heading: "STEP2-A 化粧水｜洗顔のあとすぐに",
        lead: "洗顔後の肌は乾きやすいので、タオルでふいたらすぐに化粧水を。手のひらに出して、顔全体を包みこむようになじませます。",
        slugs: ["muji-sensitive-toner", "oxy-moist-lotion", "orbis-mr-lotion"],
      },
      {
        heading: "STEP2-B 乳液｜化粧水のうるおいにフタをする",
        lead: "化粧水だけだと、うるおいが逃げやすくなります。少量の乳液を重ねて「フタ」をするイメージで。べたつきが苦手なら、さっぱりタイプを選びましょう。",
        slugs: ["orbis-mr-moisture", "magnifique-milk", "muji-sensitive-emulsion"],
      },
      {
        heading: "面倒な人は｜オールインワンでSTEP2をまとめる",
        lead: "化粧水と乳液を分けるのが面倒なら、1本で保湿が終わるオールインワンでOK。続けることがいちばん大事です。",
        slugs: ["oxy-perfect-moisture", "muji-all-in-one-gel", "null-all-in-one-mist"],
      },
      {
        heading: "STEP3 日焼け止め｜朝の最後に",
        lead: "紫外線は肌の乾燥やくすみの原因のひとつ。夏だけでなく、外に出る日は一年中使うのがおすすめです。最近はベタつきにくいメンズ用も増えています。",
        slugs: ["nivea-men-uv-protector", "bulk-homme-sunscreen", "null-sunscreen-gel"],
      },
    ],
    setsHeading: "最初にそろえるならこのセット",
    sets: [
      {
        name: "とりあえず始めるセット",
        lead: "洗顔＋オールインワンの2本だけ。まずは習慣にしたい人に。",
        slugs: ["nivea-men-face-wash", "oxy-perfect-moisture"],
      },
      {
        name: "全ステップそろえるプチプラセット",
        lead: "洗顔・化粧水・乳液・日焼け止めの4ステップを、ドラッグストアや無印良品でそろえる。",
        slugs: ["muji-mild-face-wash", "muji-sensitive-toner", "muji-sensitive-emulsion", "nivea-men-uv-protector"],
      },
      {
        name: "ブランドでそろえる本格セット",
        lead: "同じブランドでそろえると使い心地に統一感が出て、相性も気にしなくてすみます。",
        slugs: ["orbis-mr-wash", "orbis-mr-lotion", "orbis-mr-moisture"],
      },
    ],
    extraTips: [
      {
        heading: "初心者がやりがちなNG",
        items: [
          "熱いお湯で洗顔する：必要なうるおいまで落ちて、乾燥やテカリの原因に。ぬるま湯で。",
          "ゴシゴシこする：洗顔もタオルも「押さえる」が基本。",
          "化粧水だけで終わる：乳液かオールインワンで保湿を仕上げる。",
          "すぐに結果を求める：まずは1か月、毎日続けてみる。",
        ],
      },
    ],
    faq: [
      {
        q: "化粧水と乳液はどっちが先？",
        a: "化粧水が先です。洗顔 → 化粧水 → 乳液 →（朝は）日焼け止め、の順番で使います。水分の多いものから、油分の多いものへ重ねていくのが基本です。",
      },
      {
        q: "スキンケアは朝と夜、両方やるべき？",
        a: "基本は朝・夜の両方です。朝は寝ているあいだの皮脂を落として保湿し、日焼け止めで仕上げます。夜は一日の汚れを落として保湿します。",
      },
      {
        q: "何歳から始めればいい？",
        a: "年齢に関係なく、気になったときが始めどきです。10代・20代のうちから洗顔と保湿の習慣をつけておくと、その後のケアもラクになります。",
      },
      {
        q: "女性用のスキンケアを使ってもいい？",
        a: "使っても問題はありません。ただ、男性は皮脂が多い人も多いため、女性用だと重く感じることがあります。メンズ用はさっぱりした使い心地のものが多いので、最初はメンズ用がおすすめです。",
      },
    ],
    updatedAt: "2026-12-15",
  },
  {
    slug: "christmas-gift-2026",
    title: "メンズコスメのクリスマスギフト特集2026｜予算別・失敗しないプレゼントの選び方",
    shortTitle: "メンズコスメのクリスマスギフト 予算別",
    description:
      "彼氏・夫・父へのクリスマスプレゼントにメンズコスメを。3,000円以下・6,000円以下・1万円前後の予算別に、口コミ評価の高いスキンケアを厳選。肌質がわからなくても失敗しにくい選び方も解説。",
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
        slugs: ["kiehls-ultra-facial-cream", "orbis-mr-lotion", "botchan-flower-moisturizer", "bulk-homme-face-wash", "magnifique-milk"],
        notes: {
          "kiehls-ultra-facial-cream": "乾燥する冬にぴったりの保湿クリーム。28mLの小さめサイズなら予算内で、性別問わず使える。",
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
        slugs: ["shiseido-men-ultimune", "clinique-men-moisturizing-lotion", "labseries-ez-face-lotion", "aesop-facial-hydrating-cream", "kiehls-ds-clearly-bright-essence"],
        notes: {
          "shiseido-men-ultimune": "SHISEIDO MENの看板美容液。評価4.7・口コミ180件超。",
          "clinique-men-moisturizing-lotion": "口コミ1,800件超で評価4.7。迷ったらこれ、という定番の保湿ローション。",
          "labseries-ez-face-lotion": "評価4.7。軽い使い心地の乳液。",
          "aesop-facial-hydrating-cream": "ボトルのデザイン性が高く、洗面所に置いてもさまになる。",
          "kiehls-ds-clearly-bright-essence": "楽天の口コミ3,700件超で評価4.8。ベタつきにくい美容液で、性別問わず使える。",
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
