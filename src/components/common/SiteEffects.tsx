import { useEffect } from "react";
import {
  useStoredContent,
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
  // undefined = لم يحفظ الأدمن شيئاً — لا نلمس أي متغير (يبقى الثيم الافتراضي سليماً)
  const seo = useStoredContent<SeoContent>("seo");
  const appearance = useStoredContent<AppearanceContent>("appearance");

  // SEO
  useEffect(() => {
    if (!seo) return;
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

  // المظهر — تُحقن في الوضع النهاري فقط حتى لا يتعطّل الداكن
  useEffect(() => {
    if (!appearance) return;
    const navy = hexToHsl(appearance.primaryNavy);
    const gold = hexToHsl(appearance.goldAccent);
    const bg = hexToHsl(appearance.background);

    const styleId = "admin-appearance-override";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const vars: string[] = [];
    if (navy) vars.push(`--primary: ${navy};`);
    if (gold) vars.push(`--accent: ${gold}; --gold: ${gold};`);
    if (bg) vars.push(`--background: ${bg};`);
    let css = `:root:not(.dark) { ${vars.join(" ")} }`;

    // لون زر الشراء — تجاوز الأصناف المضمّنة في Tailwind
    if (appearance.buyOrange && appearance.buyOrange.toLowerCase() !== "#f97316") {
      css += `
        [class*="bg-[#F97316]"] { background-color: ${appearance.buyOrange} !important; }
        [class*="border-[#F97316]"] { border-color: ${appearance.buyOrange} !important; }
        [class*="text-[#F97316]"] { color: ${appearance.buyOrange} !important; }
      `;
    }
    styleEl.textContent = css;

    // الخط العربي — مستقل عن الثيم
    if (appearance.fontFamily && appearance.fontFamily !== "Tajawal") {
      document.body.style.fontFamily = `'${appearance.fontFamily}', 'Tajawal', system-ui, sans-serif`;
    } else {
      document.body.style.fontFamily = "";
    }

    return () => {
      styleEl?.remove();
      document.body.style.fontFamily = "";
    };
  }, [appearance]);

  return null;
};

export default SiteEffects;
