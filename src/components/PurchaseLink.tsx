"use client";

import type { ReactNode } from "react";

type Props = {
  href: string;
  rel: string;
  className: string;
  product: string;
  destination: "rakuten" | "amazon";
  placement: "sticky_bar" | "top" | "gift" | "ranking";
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
  return (
    <a {...rest} target="_blank" onClick={track} onAuxClick={track}>
      {children}
    </a>
  );
}
