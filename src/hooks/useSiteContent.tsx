import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * نظام إدارة المحتوى — كل نصوص/إعدادات الواجهة تُقرأ من جدول site_content.
 * إن كان الجدول غير موجود بعد (لم تُطبّق الـ migration) يعمل كل شيء بالقيم الافتراضية.
 */

// مخزن مشترك بسيط — يحمّل مرة واحدة ويُشارك بين كل المكونات
let cache: Record<string, any> | null = null;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

const load = () => {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const { data, error } = await supabase.from("site_content" as any).select("key,value");
        if (!error && data) {
          cache = {};
          (data as any[]).forEach((row) => { cache![row.key] = row.value; });
        } else {
          cache = {};
        }
      } catch {
        cache = {};
      }
      listeners.forEach((fn) => fn());
    })();
  }
  return loadPromise;
};

export const invalidateSiteContent = () => {
  cache = null;
  loadPromise = null;
  load();
};

/** قراءة كتلة محتوى مع قيمة افتراضية — للواجهة */
export function useSiteContent<T>(key: string, fallback: T): T {
  const [, force] = useState(0);
  useEffect(() => {
    load();
    const fn = () => force((x) => x + 1);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  const v = cache?.[key];
  return (v === undefined || v === null ? fallback : v) as T;
}

/** قراءة + كتابة — للوحة الأدمن */
export function useSiteContentAdmin() {
  const [, force] = useState(0);
  useEffect(() => {
    load();
    const fn = () => force((x) => x + 1);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);

  const save = useCallback(async (key: string, value: any) => {
    // upsert يدوي يعمل حتى بدون توليد أنواع للجدول الجديد
    const { error } = await supabase.from("site_content" as any).upsert(
      { key, value, updated_at: new Date().toISOString() } as any,
      { onConflict: "key" }
    );
    if (!error) {
      if (cache) cache[key] = value;
      listeners.forEach((fn) => fn());
    }
    return error;
  }, []);

  const ready = cache !== null;
  return { save, ready, tableMissing: ready && cache !== null && Object.keys(cache ?? {}).length === 0 };
}

/* ─────────── البنية الافتراضية لكل كتلة ─────────── */

export type TickerContent = {
  enabled: boolean;
  speed: number; // ثوانٍ للدورة
  items: string[];
};

export const DEFAULT_TICKER: TickerContent = {
  enabled: false,
  speed: 30,
  items: [],
};

export type HomeSectionKey = "hero" | "categories" | "stores" | "products" | "payments" | "trust";

export type HomeSectionsContent = {
  order: HomeSectionKey[];
  hidden: HomeSectionKey[];
};

export const DEFAULT_HOME_SECTIONS: HomeSectionsContent = {
  order: ["hero", "categories", "stores", "products", "payments", "trust"],
  hidden: [],
};

export type PageTextsContent = Record<string, { title: string; subtitle: string }>;

export const DEFAULT_PAGE_TEXTS: PageTextsContent = {
  "/shop": { title: "", subtitle: "" },
  "/deals": { title: "", subtitle: "" },
  "/new-arrivals": { title: "", subtitle: "" },
  "/categories": { title: "", subtitle: "" },
  "/stores": { title: "", subtitle: "" },
};

export type SeoContent = {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
};

export const DEFAULT_SEO: SeoContent = {
  title: "مول CIAR — بوابتك إلى عالم التسوق",
  description: "مول CIAR — منصة تجارة متكاملة: متاجر موثوقة، توصيل ذكي، محفظة موحّدة وتجربة شراء فاخرة.",
  keywords: "",
  ogImage: "",
};

export type AppearanceContent = {
  primaryNavy: string;   // hex
  goldAccent: string;
  buyOrange: string;
  background: string;
};

export const DEFAULT_APPEARANCE: AppearanceContent = {
  primaryNavy: "#0F2A43",
  goldAccent: "#C9A86A",
  buyOrange: "#F97316",
  background: "#F7F5F0",
};

export type FooterContent = {
  about: string;
  email: string;
  phone: string;
};

export const DEFAULT_FOOTER: FooterContent = {
  about: "",
  email: "support@ciar-mall.com",
  phone: "",
};
