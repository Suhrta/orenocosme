"use client";

import { useState } from "react";

/**
 * メインビジュアル。ボトルが倒れて中身が漏れ、液がかかったところから見出しがはっきり見える。
 * ボトルを押すと最初からもう一度。実在の商品を使わないための図形。動きは globals.css の spill-*
 */
const HEADING =
  "relative [grid-area:1/1] text-[34px] min-[360px]:text-[40px] md:text-[52px] font-black leading-[1.25] tracking-tight whitespace-nowrap";

export function SpillHero() {
  // key を変えて作り直すと、CSS のアニメーションが最初から再生される
  const [round, setRound] = useState(0);
  return (
    <div key={round} className="relative grid">
      <SpillingBottle className="[grid-area:1/1] w-full h-auto overflow-visible" />
      <h1 className={`spill-text-base ${HEADING}`}>
        俺の肌に、
        <br />
        俺のコスメ。
      </h1>
      {/* 液がかかったところだけ、はっきりした白で重ねる。見出しが2重に読まれないよう h1 の外に置く */}
      <p aria-hidden="true" className={`spill-text justify-self-start text-white ${HEADING}`}>
        俺の肌に、
        <br />
        俺のコスメ。
      </p>
      {/* 倒れたボトルのあたりを押せるようにする。小さい画面でも押しやすいよう、ボトルより広めにとる */}
      <button
        type="button"
        aria-label="もう一度こぼす"
        onClick={() => setRound((r) => r + 1)}
        className="absolute z-10 right-[-4%] top-[25%] w-[34%] h-[65%] cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-white"
      />
    </div>
  );
}

function SpillingBottle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 336 140" className={className} aria-hidden="true">
      {/* 白い見出しが上に載るので、読める濃さの青にする */}
      <g fill="#2c6ca3">
        <path
          className="spill-puddle"
          d="M246 74 C236 60 226 40 206 26 C190 8 160 14 138 4 C112 -8 84 2 60 -4 C30 -12 2 -4 -8 18 C-18 38 -6 52 -12 74 C-18 100 8 116 34 108 C58 100 76 116 104 112 C132 106 150 118 178 110 C206 104 214 92 246 88 Z"
        />
        <rect className="spill-drip" x="36" y="96" width="12" height="38" rx="6" />
        <rect className="spill-drip" x="150" y="98" width="9" height="28" rx="4.5" />
      </g>
      <defs>
        {/* すりガラスの丸みと、金属キャップの光り方 */}
        <linearGradient id="spill-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef3f8" />
          <stop offset="1" stopColor="#c3d3e3" />
        </linearGradient>
        <linearGradient id="spill-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7f93a8" />
          <stop offset="0.35" stopColor="#dfe7ef" />
          <stop offset="1" stopColor="#6f849a" />
        </linearGradient>
      </defs>
      <g className="spill-bottle">
        {/* 首のない円柱ボトルに、同じ太さの平たいキャップ */}
        <rect className="spill-cap" x="315" y="6" width="30" height="24" rx="2" fill="url(#spill-metal)" />
        <rect x="315" y="30" width="30" height="68" rx="2.5" fill="url(#spill-glass)" />
        <path d="M315 33 C315 31 316 30 317.5 30 L321 30 L321 98 L317.5 98 C316 98 315 97 315 95.5 Z" fill="#2c6ca3" opacity="0.6" />
        <rect x="339.5" y="34" width="2" height="58" rx="1" fill="#fff" />
        <rect x="325" y="74" width="10" height="1.6" fill="#0b1f3f" />
        <rect x="326.5" y="78" width="7" height="1" fill="#0b1f3f" opacity="0.6" />
      </g>
    </svg>
  );
}
