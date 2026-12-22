"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type HeroPick = {
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number | null;
  rating: number | null;
  rank: number;
  category: string;
};

export type HeroPickGroup = { slug: string; label: string; items: HeroPick[] };

// 切り替えの間隔（ミリ秒）
const INTERVAL = 2800;

/** トップの右側。種類を選ぶと、その種類の上位商品が順番に入れ替わって表示される。 */
export function HeroPicks({ groups }: { groups: HeroPickGroup[] }) {
  const [groupIndex, setGroupIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = groups[groupIndex]?.items ?? [];

  useEffect(() => {
    // 動きを減らす設定の人には自動で切り替えない
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setItemIndex((i) => (i + 1) % items.length), INTERVAL);
    return () => clearInterval(id);
  }, [paused, items.length]);

  if (items.length === 0) return null;
  const current = items[itemIndex % items.length];

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div role="tablist" aria-label="種類" className="flex flex-wrap gap-1.5">
        {groups.map((g, i) => (
          <button
            key={g.slug}
            type="button"
            role="tab"
            aria-selected={i === groupIndex}
            onClick={() => {
              setGroupIndex(i);
              setItemIndex(0);
            }}
            className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors ${
              i === groupIndex ? "bg-white text-navy border-white" : "border-white/40 text-white/80 hover:border-white"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <Link href={`/products/${current.slug}`} className="group mt-3 flex gap-4 p-4 bg-mist rounded-xl text-navy">
        <div className="relative shrink-0 w-36 h-48">
          {items.map((item, i) => (
            <Image
              key={item.slug}
              src={item.image}
              alt={i === itemIndex % items.length ? item.name : ""}
              fill
              sizes="144px"
              className={`object-contain mix-blend-multiply transition-opacity duration-500 ${
                i === itemIndex % items.length ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
        <div key={current.slug} className="min-w-0 self-center">
          <p className="text-xs font-bold">
            {current.category} {current.rank}位
          </p>
          <p className="mt-2 text-[13px] text-foreground-muted">{current.brand}</p>
          <p className="text-[15px] font-black leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {current.name}
          </p>
          <p className="mt-2 text-sm">
            {current.price != null && <span className="text-lg font-black">&yen;{current.price.toLocaleString()}</span>}
            {current.rating != null && <span className="ml-2 font-bold">★{current.rating}</span>}
          </p>
        </div>
      </Link>

      <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
        {items.map((item, i) => (
          <span
            key={item.slug}
            className={`h-1.5 rounded-full transition-all ${i === itemIndex % items.length ? "w-5 bg-white" : "w-1.5 bg-white/40"}`}
          />
        ))}
      </div>
    </div>
  );
}
