-- 記事を検索エンジンに載せるか。false の記事は noindex にし、一覧・サイトマップ・関連リンクから外す（ページ自体は残す）。
-- 2026-12-16: AI 量産記事をやめる方針に合わせ、Search Console で過去3か月にクリックがあった 19 本だけ残した。
alter table articles add column if not exists indexed boolean not null default true;

update articles set indexed = slug in (
  'mens-whitening-lotion-ranking',
  'mens-aging-care-lotion-ranking',
  'mens-depacos-brand-guide',
  'mens-pore-care-toner-ranking',
  'mens-moisturizing-cream-ranking',
  'mens-winter-moisturizing-cream-ranking',
  'mens-oily-skin-face-wash-ranking-2025',
  'mens-eye-cream-ranking',
  'mens-oily-acne-face-wash-ranking-2025',
  'mens-sensitive-skin-emulsion-ranking',
  'mens-aging-care-guide-30s-40s',
  'mens-toner-ranking-bulk-homme-orbis-ulos-shiseido',
  'mens-skincare-brand-comparison',
  'mens-oily-skin-toner-ranking',
  'mens-sensitive-skin-toner-ranking',
  'mens-moisturizing-cream-guide',
  'mens-serum-ranking-shiseido-andgino-labseries',
  'mens-emulsion-ranking-bulk-homme-orbis-shiseido-kiehls',
  'mens-face-wash-ranking-uno-muji-bulk-homme-orbis'
);
