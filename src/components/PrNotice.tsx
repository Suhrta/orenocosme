import Link from "next/link";

// ステマ規制（景品表示法）対応: 全ページの上部に広告であることを表示する
export function PrNotice() {
  return (
    <div className="bg-navy border-t border-white/10">
      <p className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-1.5 text-[11px] text-white/60 whitespace-nowrap">
        <span className="font-bold text-white/80 mr-1">PR</span>
        当サイトは広告を含みます。
        <Link href="/about#affiliate" className="underline underline-offset-2 hover:text-white ml-1">
          詳しく
        </Link>
      </p>
    </div>
  );
}
