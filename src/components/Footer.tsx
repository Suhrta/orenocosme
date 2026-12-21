import Link from "next/link";
import {
  AFFILIATE_AD_DISCLOSURE,
  AMAZON_ASSOCIATE_DISCLOSURE,
} from "@/lib/affiliate";

const footerLinks = [
  {
    title: "サービス",
    links: [
      { label: "ランキング", href: "/ranking" },
      { label: "商品検索", href: "/products" },
      { label: "AI肌診断", href: "/diagnosis" },
    ],
  },
  {
    title: "コンテンツ",
    links: [
      { label: "コラム", href: "/articles" },
      { label: "ブランド一覧", href: "/brands" },
      { label: "特集", href: "/features" },
      { label: "彼氏・夫へのギフト", href: "/gift" },
      { label: "肌質・悩みから探す", href: "/concerns" },
    ],
  },
  {
    title: "サポート",
    links: [
      { label: "お問い合わせ", href: "/contact" },
      { label: "利用規約", href: "/terms" },
      { label: "プライバシーポリシー", href: "/privacy" },
      { label: "運営者情報・編集方針", href: "/about" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-foreground text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link href="/" className="inline-block">
            <span className="text-lg font-bold font-brush">オレのコスメ</span>
            <span className="block text-xs text-white/60 mt-1">
              メンズコスメ総合サイト
            </span>
          </Link>
          <p className="mt-4 text-sm text-white/60 leading-relaxed max-w-md">
            メンズコスメの口コミ・レビュー・ランキングからあなたに合ったアイテムが見つかる。
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 sm:gap-8">
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs sm:text-sm font-bold mb-3 sm:mb-4">{group.title}</h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs sm:text-sm text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-white/20 text-center text-xs text-white/40">
          <p className="mb-1 leading-relaxed">{AMAZON_ASSOCIATE_DISCLOSURE}</p>
          <p className="mb-4 leading-relaxed">{AFFILIATE_AD_DISCLOSURE}</p>
          <p className="mb-2">
            <a
              href="https://developers.rakuten.com/"
              target="_blank"
              rel="noopener"
              className="text-white/60 hover:text-white transition-colors"
            >
              Supported by Rakuten Developers
            </a>
          </p>
          &copy; {new Date().getFullYear()} オレのコスメ All rights reserved.
        </div>
      </div>
    </footer>
  );
}
