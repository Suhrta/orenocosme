@AGENTS.md

# プロジェクト概要

「オレのコスメ」（https://oreno-cosme.com）。メンズ向け顔用スキンケア商品の比較・ランキング・記事を掲載するアフィリエイトサイト（楽天アフィリエイト）。

## 技術スタックと主要ディレクトリ

- Next.js 16（App Router）/ React 19 / TypeScript / Tailwind CSS 4
- Supabase（DB）、Anthropic SDK（AI生成）、Vercel（ホスティング・Analytics）
- `src/app/` ページ・API ルート（products, brands, ranking, articles, compare, diagnosis など）
- `src/components/` UIコンポーネント / `src/lib/` データ取得・型・ユーティリティ（`data.ts`, `supabase*.ts` など）
- `scripts/` 楽天・AI を使うバッチ処理（Node.js スクリプト）
- `supabase/migrations/` DBスキーマのマイグレーション
- `.github/workflows/` 定期実行・自動化ワークフロー

## 開発コマンド

- `npm run dev` 開発サーバー
- `npm run build` 本番ビルド（実装後は必ず成功を確認する）
- `npm run start` ビルド済みアプリの起動
- `npm run lint` ESLint

## データの流れ（新商品の自動追加）

1. `discover-products.yml`（毎週土曜）が `scripts/discover-products.js` で楽天を検索し、サイト未掲載の人気商品を AI で判定。結果を `product_candidates` に記録し、承認待ちの候補を Issue（ラベル `product-candidates`）にする。
2. 人がIssueで載せたい商品にチェックを入れて Issue を閉じる。
3. `add-approved-products.yml` が `scripts/add-approved-products.js` を実行し、チェック済み商品を追加（新ブランドも作成）。未チェックは「不採用」として記録。
- その他: `refresh-products.yml`（楽天から価格・評価を毎週更新）、`generate-article.yml`（毎日記事生成）。

## 作業ルール

- 本番データ・外部サービス（Supabase 本番、楽天、Anthropic API 等）への書き込みはしない。スクリプトはドライランで確認する。
- DBスキーマの変更が必要になったら実装を止め、Issue にコメントで報告する。
- 変更は最小限にし、依頼にないリファクタリングはしない。
