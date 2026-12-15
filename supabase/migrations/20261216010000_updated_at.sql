-- 「更新日」をページに出すための列。
-- 内容に意味のある変更があったときだけ更新する（タグ付けや SEO 文言の変更では動かさない）。
alter table articles add column if not exists updated_at timestamptz;
update articles set updated_at = coalesce(published_at, created_at) where updated_at is null;
alter table articles alter column updated_at set default now();

alter table products add column if not exists updated_at timestamptz;
update products set updated_at = created_at where updated_at is null;
alter table products alter column updated_at set default now();

create or replace function touch_article_updated_at() returns trigger
language plpgsql as $$
begin
  if new.title is distinct from old.title or new.body is distinct from old.body then
    new.updated_at := now();
  end if;
  return new;
end $$;

drop trigger if exists articles_touch_updated_at on articles;
create trigger articles_touch_updated_at before update on articles
  for each row execute function touch_article_updated_at();

create or replace function touch_product_updated_at() returns trigger
language plpgsql as $$
begin
  if new.price is distinct from old.price
     or new.amazon_rating is distinct from old.amazon_rating
     or new.amazon_review_count is distinct from old.amazon_review_count
     or new.rakuten_rating is distinct from old.rakuten_rating
     or new.rakuten_review_count is distinct from old.rakuten_review_count
     or new.ai_review_pros is distinct from old.ai_review_pros
     or new.ai_review_cons is distinct from old.ai_review_cons
     or new.affiliate_links is distinct from old.affiliate_links then
    new.updated_at := now();
  end if;
  return new;
end $$;

drop trigger if exists products_touch_updated_at on products;
create trigger products_touch_updated_at before update on products
  for each row execute function touch_product_updated_at();
