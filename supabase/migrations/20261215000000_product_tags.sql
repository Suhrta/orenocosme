-- =============================================
-- 商品の肌質・肌悩みタグ
--   skin_types … 向いている肌質（oily / dry / combination / sensitive / normal）
--   concerns   … 対応する肌悩み（acne / pores / shine / dryness / aging / shaving / dullness）
-- 値は src/lib/tags.ts の定義と一致させること。
-- 定数デフォルトの列追加はメタデータ変更のみでテーブル書き換えは発生しない。
-- 商品数が少ない（数百件規模）ためインデックスは張らない。
-- =============================================
alter table products
  add column if not exists skin_types text[] not null default '{}',
  add column if not exists concerns text[] not null default '{}';
