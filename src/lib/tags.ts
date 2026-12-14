// 商品の肌質・肌悩みタグの定義。
// DB の products.skin_types / products.concerns に入る値はここのキーと一致させる。
// scripts/tag-products.js もこの定義を参照する（JS から読めるよう TAG_DEFS をプレーンに保つ）。

export const SKIN_TYPES = {
  oily: { label: "脂性肌", short: "脂性肌", desc: "皮脂が多く、テカリやベタつきが出やすい肌" },
  dry: { label: "乾燥肌", short: "乾燥肌", desc: "うるおいが不足しやすく、つっぱりや粉ふきが起きやすい肌" },
  combination: { label: "混合肌", short: "混合肌", desc: "Tゾーンはテカるのに、頬や口まわりは乾燥する肌" },
  sensitive: { label: "敏感肌", short: "敏感肌", desc: "刺激を感じやすく、赤みやかゆみが出やすい肌" },
} as const;

export const CONCERNS = {
  acne: { label: "ニキビ・肌荒れ", short: "ニキビ", desc: "ニキビや肌荒れをくり返しやすい" },
  pores: { label: "毛穴", short: "毛穴", desc: "毛穴の開き・黒ずみ・詰まりが気になる" },
  shine: { label: "テカリ・皮脂", short: "テカリ", desc: "日中のテカリやベタつきが気になる" },
  dryness: { label: "乾燥", short: "乾燥", desc: "つっぱり・粉ふき・かさつきが気になる" },
  aging: { label: "エイジングケア", short: "エイジング", desc: "ハリ不足や年齢による変化が気になってきた" },
  shaving: { label: "ヒゲ剃り後のケア", short: "ヒゲ剃り後", desc: "ヒゲ剃り後のヒリヒリや肌の負担が気になる" },
  dullness: { label: "くすみ・シミ", short: "くすみ", desc: "肌のくすみや日焼けによるシミが気になる" },
} as const;

export type SkinType = keyof typeof SKIN_TYPES;
export type Concern = keyof typeof CONCERNS;

export const SKIN_TYPE_KEYS = Object.keys(SKIN_TYPES) as SkinType[];
export const CONCERN_KEYS = Object.keys(CONCERNS) as Concern[];

// URL 用（/concerns/[tag]）。肌質・悩みを同じ階層で扱う。
export type TagKey = SkinType | Concern;

export function tagInfo(key: string): { label: string; short: string; desc: string; kind: "skin" | "concern" } | null {
  if (key in SKIN_TYPES) return { ...SKIN_TYPES[key as SkinType], kind: "skin" };
  if (key in CONCERNS) return { ...CONCERNS[key as Concern], kind: "concern" };
  return null;
}

export const ALL_TAG_KEYS: TagKey[] = [...SKIN_TYPE_KEYS, ...CONCERN_KEYS];
