import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
// next/font/google はビルドのたびに Google から取得し、失敗するとデプロイごと止まるため、npm のフォントを使う
import "@fontsource-variable/noto-sans-jp";
import "@fontsource/zen-antique";
import "./globals.css";
import { Header } from "@/components/Header";
import { PrNotice } from "@/components/PrNotice";
import { Footer } from "@/components/Footer";
import { AffiliateClickTracker } from "@/components/AffiliateClickTracker";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL("https://oreno-cosme.com"),
  title: {
    default: "オレのコスメ｜メンズコスメの口コミ分析・おすすめ比較【2026年】",
    template: "%s | オレのコスメ",
  },
  description:
    "メンズコスメの口コミをAIが徹底分析。洗顔・化粧水・乳液・オールインワンの本当の評判がわかる。Amazon・楽天の口コミからメリット・デメリットを要約。ランキング・肌診断も無料。",
  openGraph: {
    siteName: "オレのコスメ",
    type: "website",
    locale: "ja_JP",
    images: [{ url: "/images/hero-bg.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: "/site-icon.png",
    apple: "/apple-icon.png",
  },
  verification: {
    google: "SkjBxjLv2pAcLHZFANQMzW2eczSbQOJIejDPeOtlx2o",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="antialiased">
      <head>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="gtag-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </head>
      <body className="min-h-screen flex flex-col font-sans">
        <Header />
        <PrNotice />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
        {GA_ID && <AffiliateClickTracker />}
      </body>
    </html>
  );
}
