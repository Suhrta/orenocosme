"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// どのページのどのストアのリンクが押されたかをGA4に送る。
// リンクごとにonClickを付けずに済むよう、document全体のクリックを1か所で拾う。
function detectStore(href: string): "amazon" | "rakuten" | "a8" | null {
  let host: string;
  try {
    host = new URL(href).hostname;
  } catch {
    return null;
  }
  if (host.endsWith("amazon.co.jp") || host === "amzn.to") return "amazon";
  if (host.endsWith("rakuten.co.jp")) return "rakuten";
  if (host.endsWith("a8.net")) return "a8";
  return null;
}

export function AffiliateClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button === 2) return; // 右クリックは数えない
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const store = detectStore(link.href);
      if (!store || !window.gtag) return;
      window.gtag("event", "affiliate_click", {
        store,
        page_path: window.location.pathname,
        link_text: (link.textContent || "").trim().slice(0, 100),
        transport_type: "beacon",
      });
    };
    // 中クリック（新しいタブで開く）も拾う
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
}
