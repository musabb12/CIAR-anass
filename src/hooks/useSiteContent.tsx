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

/**
 * التخزين: صفوف hero_media من نوع "cms" — جدول موجود مسبقاً بصلاحيات جاهزة
 * (قراءة عامة + كتابة للأدمن). المفتاح في title والمحتوى JSON في url.
 * is_active=false دائماً فلا تظهر في سلايدر الهيرو إطلاقاً — تخزين خفي بالكامل.
 */
const CMS_TYPE = "cms";

const load = () => {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const { data, error } = await supabase
          .from("hero_media" as any)
          .select("title,url")
          .eq("media_type", CMS_TYPE);
        cache = {};
        if (!error && data) {
          (data as any[]).forEach((row) => {
            try { cache![row.title] = JSON.parse(row.url); } catch { /* skip */ }
          });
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

/** قراءة القيمة المخزّنة فقط — undefined إن لم يحفظها الأدمن (لا قيمة افتراضية) */
export function useStoredContent<T>(key: string): T | undefined {
  const [, force] = useState(0);
  useEffect(() => {
    load();
    const fn = () => force((x) => x + 1);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return cache?.[key] as T | undefined;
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
    const payload = JSON.stringify(value);
    // حدّث إن وُجد، وإلا أدرج — upsert يدوي لأن لا قيد فريد على title
    const { data: existing } = await supabase
      .from("hero_media" as any)
      .select("id")
      .eq("media_type", CMS_TYPE)
      .eq("title", key)
      .limit(1);
    let error: any = null;
    if (existing && (existing as any[]).length) {
      const res = await supabase
        .from("hero_media" as any)
        .update({ url: payload, updated_at: new Date().toISOString() } as any)
        .eq("id", (existing as any[])[0].id);
      error = res.error;
    } else {
      const res = await supabase.from("hero_media" as any).insert({
        media_type: CMS_TYPE,
        title: key,
        url: payload,
        is_active: false,
        sort_order: 9999,
      } as any);
      error = res.error;
    }
    if (!error) {
      if (cache) cache[key] = value;
      listeners.forEach((fn) => fn());
    }
    return error;
  }, []);

  return { save, ready: cache !== null };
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
  fontFamily: string;
};

export const DEFAULT_APPEARANCE: AppearanceContent = {
  primaryNavy: "#0F2A43",
  goldAccent: "#C9A86A",
  buyOrange: "#F97316",
  background: "#F7F5F0",
  fontFamily: "Tajawal",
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

export type AiFeatures = {
  chat: boolean;
  sentiment: boolean;
  seo: boolean;
  recommendations: boolean;
  inventory: boolean;
  fraud: boolean;
};

export type AiContent = {
  enabled: boolean;
  name: string;
  greeting: string;
  greetingEn: string;
  instructions: string;
  suggestions: string[];
  features: AiFeatures;
};

export const DEFAULT_AI_FEATURES: AiFeatures = {
  chat: true,
  sentiment: true,
  seo: false,
  recommendations: true,
  inventory: true,
  fraud: true,
};

export const DEFAULT_AI: AiContent = {
  enabled: true,
  name: "جني",
  greeting: "أهلاً بك في مول CIAR ✨ أنا مساعدك الذكي — أساعدك في إيجاد أفضل المنتجات والعروض. كيف أخدمك؟",
  greetingEn: "Welcome to CIAR Mall ✨ I'm your smart assistant. How can I help you?",
  instructions: "",
  suggestions: ["ما هي أفضل العروض اليوم؟", "ساعدني في إيجاد هدية", "كيف أتتبع طلبي؟"],
  features: DEFAULT_AI_FEATURES,
};
