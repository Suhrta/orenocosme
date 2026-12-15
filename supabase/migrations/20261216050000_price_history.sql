-- 商品の価格・評価の記録。毎週の楽天更新（refresh-rakuten.js）で、変化がなくても1日1行残す。
-- 数か月たまったら「価格の推移」「今は安いか」をページに出す。
create table if not exists product_price_history (
  product_id bigint not null references products (id) on delete cascade,
  recorded_on date not null,
  price integer,
  rakuten_rating numeric(2, 1),
  rakuten_review_count integer,
  primary key (product_id, recorded_on)
);

alter table product_price_history enable row level security;

-- 公開している価格情報なので、サイト（anon キー）からの読み取りは許可する。書き込みは service role のみ。
drop policy if exists "price history is readable" on product_price_history;
create policy "price history is readable" on product_price_history
  for select to anon, authenticated using (true);

-- 記録を始めた日の時点の値を最初の1行として入れる
insert into product_price_history (product_id, recorded_on, price, rakuten_rating, rakuten_review_count)
select id, (now() at time zone 'Asia/Tokyo')::date, price, rakuten_rating, rakuten_review_count
from products
where price is not null
on conflict do nothing;
