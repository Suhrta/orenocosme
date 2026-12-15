-- 候補の画像を AI で選んだ結果（使える画像が無かった理由など）
alter table product_candidates add column if not exists image_note text;
