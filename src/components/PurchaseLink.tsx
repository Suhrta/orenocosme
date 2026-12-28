"use client";

import type { MouseEvent, ReactNode } from "react";

type Props = {
  href: string;
  rel: string;
  className: string;
  product: string;
  destination: "rakuten" | "amazon";
  placement: "sticky_bar" | "top" | "gift" | "ranking" | "ranking_category" | "diagnosis" | "concern";
  children: ReactNode;
};

// 購入ボタンのクリックをGA4（purchase_click）に送る。gtagが無い環境では何もしない。
export function PurchaseLink({ product, destination, placement, children, ...rest }: Props) {
  const track = () => {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag("event", "purchase_click", {
      product,
      destination,
      placement,
      transport_type: "beacon",
    });
  };
  // auxclick は右クリックでも発火するため、中クリック（新しいタブで開く）だけ数える
  const trackMiddleClick = (e: MouseEvent) => {
    if (e.button === 1) track();
  };
  return (
    <a {...rest} target="_blank" onClick={track} onAuxClick={trackMiddleClick}>
      {children}
    </a>
  );
}
