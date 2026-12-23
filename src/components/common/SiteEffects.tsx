import { useEffect } from "react";
import {
  useSiteContent, DEFAULT_SEO, DEFAULT_APPEARANCE,
  type SeoContent, type AppearanceContent,
} from "@/hooks/useSiteContent";

const hexToHsl = (hex: string): string | null => {
  const m = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(m)) return null;
  const r = parseInt(m.slice(0, 2), 16) / 255;
  const g = parseInt(m.slice(2, 4), 16) / 255;
  const b = parseInt(m.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

/** يطبّق إعدادات SEO والمظهر المُدارة من لوحة الأدمن على كامل الموقع */
const SiteEffects = () => {
  const seo = useSiteContent<SeoContent>("seo", DEFAULT_SEO);
  const appearance = useSiteContent<AppearanceContent>("appearance", DEFAULT_APPEARANCE);

  // SEO
  useEffect(() => {
    if (seo.title) document.title = seo.title;
    const setMeta = (name: string, content: string, prop = false) => {
      if (!content) return;
      let el = document.querySelector(prop ? `meta[property="${name}"]` : `meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(prop ? "property" : "name", name);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    setMeta("description", seo.description);
    setMeta("keywords", seo.keywords);
    setMeta("og:title", seo.title, true);
    setMeta("og:description", seo.description, true);
    if (seo.ogImage) setMeta("og:image", seo.ogImage, true);
  }, [seo]);

  // المظهر — متغيرات CSS + تجاوز البرتقالي المضمّن
  useEffect(() => {
    const root = document.documentElement;
    const navy = hexToHsl(appearance.primaryNavy);
    const gold = hexToHsl(appearance.goldAccent);
    const bg = hexToHsl(appearance.background);
    if (navy) root.style.setProperty("--primary", navy);
    if (gold) {
      root.style.setProperty("--accent", gold);
      root.style.setProperty("--gold", gold);
    }
    if (bg) root.style.setProperty("--background", bg);

    // الخط العربي
    if (appearance.fontFamily && appearance.fontFamily !== "Tajawal") {
      document.body.style.fontFamily = `'${appearance.fontFamily}', 'Tajawal', system-ui, sans-serif`;
    } else {
      document.body.style.fontFamily = "";
    }

    // لون زر الشراء — تجاوز الأصناف المضمّنة في Tailwind
    const styleId = "buy-orange-override";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (appearance.buyOrange.toLowerCase() !== "#f97316") {
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = `
        [class*="bg-[#F97316]"] { background-color: ${appearance.buyOrange} !important; }
        [class*="border-[#F97316]"] { border-color: ${appearance.buyOrange} !important; }
        [class*="text-[#F97316]"] { color: ${appearance.buyOrange} !important; }
      `;
    } else if (styleEl) {
      styleEl.remove();
    }

    return () => {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--accent");
      root.style.removeProperty("--gold");
      root.style.removeProperty("--background");
      document.body.style.fontFamily = "";
    };
  }, [appearance]);

  return null;
};

export default SiteEffects;
