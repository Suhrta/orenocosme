"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ProductWithRelations } from "@/lib/types";
import { RankingCard } from "@/components/RankingCard";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

type DiagnosisResult = {
  skin_type: string;
  skin_type_description: string;
  scores: {
    moisture: number;
    oil_balance: number;
    texture: number;
    firmness: number;
  };
  overall_score: number;
  advice: string;
  recommended_products: {
    product: ProductWithRelations;
    reason: string;
  }[];
};

const TOTAL_STEPS = 6;

const skinTypeOptions = [
  "全体的にテカる",
  "全体的につっぱる",
  "Tゾーンだけテカり、頬は乾く",
  "赤みやヒリつきが出やすい",
];

const concernOptions = [
  "ニキビ・吹き出物",
  "毛穴の開き・黒ずみ",
  "シミ・くすみ",
  "乾燥・かさつき",
  "テカリ・ベタつき",
  "特になし",
];

const ageOptions = ["10代", "20代前半", "20代後半", "30代", "40代以上"];

const currentCareOptions = [
  "水で洗うだけ",
  "洗顔料を使っている",
  "洗顔＋化粧水",
  "洗顔＋化粧水＋乳液・クリーム",
];

const budgetOptions = [
  "〜1,000円",
  "1,000〜3,000円",
  "3,000〜5,000円",
  "5,000円以上",
];

const primaryButton =
  "w-full flex items-center justify-center py-5 bg-cta text-navy text-xl font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed";
const outlineButton =
  "w-full flex items-center justify-center py-4 border-2 border-navy text-navy font-black rounded-lg hover:bg-navy hover:text-white transition-colors";

function Options({
  options,
  selected,
  onSelect,
}: {
  options: string[];
  selected: string[];
  onSelect: (option: string) => void;
}) {
  return (
    <div className="space-y-3">
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onSelect(option)}
          aria-pressed={selected.includes(option)}
          className={`w-full text-left px-5 py-5 rounded-lg border-2 text-base font-bold transition-colors ${
            selected.includes(option)
              ? "border-navy bg-navy text-white"
              : "border-border bg-white text-navy hover:border-navy"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const waitSteps = ["回答を確認しています", "合う商品をしぼり込んでいます", "3点を選んでいます"];

function Waiting() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => Math.min(i + 1, waitSteps.length - 1)), 3000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="min-h-[70vh] bg-navy text-white flex flex-col items-center justify-center px-5">
      <p className="text-2xl md:text-4xl font-black text-center" role="status">
        {waitSteps[index]}
      </p>
      <div className="mt-8 w-full max-w-xs h-2 bg-white/20 rounded-full overflow-hidden">
        <div className="diagnosis-wait h-full bg-white rounded-full" />
      </div>
      <p className="mt-4 text-[13px] text-white/70">10秒ほどかかります</p>
    </div>
  );
}

export default function DiagnosisPage() {
  const [step, setStep] = useState<Step>(1);
  const [skinType, setSkinType] = useState("");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [age, setAge] = useState("");
  const [currentCare, setCurrentCare] = useState("");
  const [budget, setBudget] = useState("");
  const [freeText, setFreeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState("");

  function selectSingle(value: string, setter: (v: string) => void) {
    setter(value);
    setTimeout(() => setStep((s) => Math.min(s + 1, TOTAL_STEPS) as Step), 200);
  }

  function toggleConcern(value: string) {
    if (value === "特になし") {
      setConcerns(["特になし"]);
      return;
    }
    setConcerns((prev) => {
      const filtered = prev.filter((c) => c !== "特になし");
      return filtered.includes(value)
        ? filtered.filter((c) => c !== value)
        : [...filtered, value];
    });
  }

  async function submitDiagnosis() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/diagnosis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skinType,
          concerns,
          age,
          currentCare,
          budget,
          freeText,
        }),
      });
      if (!res.ok) throw new Error("診断に失敗しました");
      const data = await res.json();
      setResult(data);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch {
      setError("いま診断が使えません。ランキングから選べます。");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(1);
    setSkinType("");
    setConcerns([]);
    setAge("");
    setCurrentCare("");
    setBudget("");
    setFreeText("");
    setResult(null);
    setError("");
  }

  function handleShare() {
    const text = `AI肌診断の結果：${result?.skin_type}\nあなたも診断してみよう！`;
    const url = "https://oreno-cosme.com/diagnosis";
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank"
    );
  }

  if (loading) return <Waiting />;

  if (result) {
    const scores = [
      { label: "水分量", score: result.scores.moisture },
      { label: "皮脂バランス", score: result.scores.oil_balance },
      { label: "キメ", score: result.scores.texture },
      { label: "ハリ・弾力", score: result.scores.firmness },
    ];
    return (
      <>
        <section className="bg-navy text-white">
          <div className="max-w-2xl mx-auto px-5 sm:px-6 py-8 md:py-14">
            <h1 className="font-black leading-tight">
              <span className="block text-base md:text-xl">あなたの肌は</span>
              <span className="text-[40px] md:text-6xl">{result.skin_type}</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed">{result.advice}</p>
          </div>
        </section>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 text-navy">
          {result.recommended_products.length > 0 && (
            <>
              <h2 className="text-xl font-black">あなたに合う{result.recommended_products.length}点</h2>
              <ol className="mt-4 space-y-3">
                {result.recommended_products.map(({ product, reason }) => (
                  <RankingCard key={product.slug} product={product} reason={reason} placement="diagnosis" />
                ))}
              </ol>
            </>
          )}
          <Link href="/ranking" className={`mt-6 ${outlineButton}`}>
            ランキングも見る
          </Link>

          <h2 className="mt-14 text-xl font-black">肌のめやす</h2>
          <dl className="mt-4 space-y-3">
            {scores.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <dt className="w-24 shrink-0 text-[13px] font-bold">{item.label}</dt>
                <dd className="flex flex-1 items-center gap-3">
                  <span className="flex-1 h-2 bg-mist rounded-full overflow-hidden" aria-hidden="true">
                    <span
                      className="block h-full bg-navy rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                    />
                  </span>
                  <span className="w-8 text-right font-black">{item.score}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[11px] text-foreground-muted">
            回答をもとにAIが出した目安です。肌を測定した数値や、医療上の診断ではありません。
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3 text-sm">
            <button onClick={reset} className={outlineButton}>
              もう一度
            </button>
            <button onClick={handleShare} className={outlineButton}>
              Xでシェア
            </button>
          </div>
        </div>
      </>
    );
  }

  const questions: Record<Step, string> = {
    1: "洗顔して30分後、\n何もつけない肌は？",
    2: "気になる悩みは？\n（いくつでも）",
    3: "年代は？",
    4: "今のスキンケアは？",
    5: "月の予算は？",
    6: "ほかに\n気になることは？",
  };

  return (
    <>
      <section className="bg-navy text-white">
        <div className="max-w-xl mx-auto px-5 sm:px-6 py-6 md:py-10">
          <div className="flex items-baseline justify-between">
            <h1 className="text-base font-black">6問で肌診断</h1>
            <span className="text-[13px] text-white/70">
              {step} / {TOTAL_STEPS}
            </span>
          </div>
          <div className="mt-3 h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          <h2 className="mt-6 min-h-[2lh] text-[28px] md:text-4xl font-black leading-tight whitespace-pre-line">
            {questions[step]}
          </h2>
        </div>
      </section>

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        {step === 1 && (
          <Options options={skinTypeOptions} selected={[skinType]} onSelect={(o) => selectSingle(o, setSkinType)} />
        )}
        {step === 2 && (
          <>
            <Options options={concernOptions} selected={concerns} onSelect={toggleConcern} />
            <button onClick={() => setStep(3)} disabled={concerns.length === 0} className={`mt-6 ${primaryButton}`}>
              次へ
            </button>
          </>
        )}
        {step === 3 && <Options options={ageOptions} selected={[age]} onSelect={(o) => selectSingle(o, setAge)} />}
        {step === 4 && (
          <Options
            options={currentCareOptions}
            selected={[currentCare]}
            onSelect={(o) => selectSingle(o, setCurrentCare)}
          />
        )}
        {step === 5 && (
          <Options options={budgetOptions} selected={[budget]} onSelect={(o) => selectSingle(o, setBudget)} />
        )}
        {step === 6 && (
          <>
            {error && (
              <div className="mb-6 p-4 bg-mist rounded-lg">
                <p className="text-sm font-bold text-navy">{error}</p>
                <Link href="/ranking" className={`mt-3 bg-white ${outlineButton}`}>
                  ランキングから選ぶ
                </Link>
              </div>
            )}
            <button onClick={submitDiagnosis} className={primaryButton}>
              {freeText.trim() ? "この内容で診断する" : "書かずに診断する"}
            </button>
            <label htmlFor="free-text" className="mt-8 block text-[13px] font-bold text-navy">
              書くと、より合う商品を選べます（任意）
            </label>
            <textarea
              id="free-text"
              value={freeText}
              onChange={(e) => setFreeText(e.target.value.slice(0, 200))}
              rows={3}
              maxLength={200}
              className="mt-2 w-full px-4 py-3 border-2 border-border rounded-lg text-base text-navy bg-white resize-none focus:outline-none focus:border-navy transition-colors"
              placeholder="例：ヒゲ剃り後に肌が荒れやすい"
            />
          </>
        )}

        {step > 1 && (
          <button
            onClick={() => setStep((s) => (s - 1) as Step)}
            className="mt-6 py-2 text-sm font-bold text-foreground-muted hover:text-navy transition-colors"
          >
            ← 前の質問に戻る
          </button>
        )}
      </div>
    </>
  );
}
