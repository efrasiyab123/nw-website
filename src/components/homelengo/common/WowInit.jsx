"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Şablondaki kaydırınca belirme animasyonu (App.jsx'teki WOW kurulumu). Yalnızca tarayıcıda yüklenir; mobilde kapalı. */
export default function WowInit() {
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    import("./wow").then(({ default: WOW }) => {
      if (!cancelled) new WOW({ mobile: false, live: false }).init();
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);
  return null;
}
