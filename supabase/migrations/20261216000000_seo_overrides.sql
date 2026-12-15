-- 検索結果に出すタイトル・説明文を、ページ上の見出しとは別に指定できるようにする。
-- null の場合は従来どおり自動生成する。
alter table articles
  add column if not exists seo_title text,
  add column if not exists meta_description text;
alter table products
  add column if not exists seo_title text,
  add column if not exists meta_description text;
