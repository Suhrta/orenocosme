import Link from "next/link";

// ステマ規制（景品表示法）対応: 全ページの上部に広告であることを表示する
export function PrNotice() {
  return (
    <div className="bg-background-secondary border-b border-border">
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 text-[11px] text-foreground-muted">
        <span className="font-bold text-foreground mr-1">PR</span>
        当サイトはアフィリエイト広告（Amazonアソシエイト・楽天アフィリエイト等）を利用しています。
        <Link href="/about#affiliate" className="underline underline-offset-2 hover:text-foreground ml-1">
          詳しく
        </Link>
      </p>
    </div>
  );
}
