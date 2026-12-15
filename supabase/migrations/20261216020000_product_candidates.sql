-- 楽天から見つけた「新商品の候補」。
-- 毎週の候補探しで追加し、GitHub Issue での承認結果をここに記録する。
-- 一度判定した楽天商品（除外・却下を含む）は二度と提案・判定しないため、item_url で一意にする。
create table if not exists product_candidates (
  id bigint generated always as identity primary key,
  item_url text not null unique,
  item_name text not null,
  shop_name text,
  price integer,
  review_average numeric(3, 2),
  review_count integer,
  image_url text,
  affiliate_url text,
  category_slug text,
  brand_name text,
  brand_slug text,
  product_name text,
  product_slug text,
  volume text,
  is_new_brand boolean not null default false,
  -- excluded: AI が対象外と判定 / pending: 承認待ち / rejected: 不採用 / added: 追加済み / failed: 追加に失敗
  status text not null default 'pending'
    check (status in ('excluded', 'pending', 'rejected', 'added', 'failed')),
  reason text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create index if not exists product_candidates_status_idx on product_candidates (status);
create index if not exists product_candidates_product_slug_idx on product_candidates (product_slug);

-- サイト（anon キー）からは読ませない。スクリプトは service role で読み書きする。
alter table product_candidates enable row level security;
