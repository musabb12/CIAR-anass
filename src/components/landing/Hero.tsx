import { Search, ArrowLeft, Store as StoreIcon, Package, Grid3X3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useHeroMedia, HeroMediaItem } from "@/hooks/useHeroMedia";
import { useI18n } from "@/hooks/useI18n";
import { supabase } from "@/integrations/supabase/client";

const HERO_SLIDE_INTERVAL_MS = 5500;

const FALLBACK_SLIDES: HeroMediaItem[] = [
  {
    id: "fallback-commerce", media_type: "image",
    url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80",
    poster_url: null,
    title: "مول CIAR", subtitle: "كل المتاجر التي تحتاجها في مكان واحد — تسوّق، قارن، واطلب بثقة.",
    badge_text: "مول إلكتروني متكامل", cta_text: null, cta_url: null,
    text_align: "center", text_color: "#FFFFFF",
    sort_order: 0, is_active: true, overlay_opacity: 0.5, duration_ms: HERO_SLIDE_INTERVAL_MS, effect: "fade",
  },
  {
    id: "fallback-mall", media_type: "image",
    url: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1920&q=80",
    poster_url: null,
    title: "عشرات المتاجر الموثوقة", subtitle: "من الإلكترونيات إلى العطور — متاجر موثّقة بمنتجات أصلية.",
    badge_text: "متاجر موثّقة", cta_text: null, cta_url: null,
    text_align: "center", text_color: "#FFFFFF",
    sort_order: 1, is_active: true, overlay_opacity: 0.5, duration_ms: HERO_SLIDE_INTERVAL_MS, effect: "fade",
  },
  {
    id: "fallback-fashion", media_type: "image",
    url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80",
    poster_url: null,
    title: "أزياء لكل ذوق", subtitle: "فساتين، بدلات، وأحذية من أفضل متاجر المول.",
    badge_text: "موضة وأناقة", cta_text: null, cta_url: null,
    text_align: "center", text_color: "#FFFFFF",
    sort_order: 2, is_active: true, overlay_opacity: 0.55, duration_ms: HERO_SLIDE_INTERVAL_MS, effect: "fade",
  },
];

const Hero = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { items } = useHeroMedia();
  const [idx, setIdx] = useState(0);
  const [query, setQuery] = useState("");
  const [chips, setChips] = useState<{ id: string; name_ar: string | null; slug: string | null }[]>([]);
  const [stats, setStats] = useState({ stores: 0, products: 0, categories: 0 });

  const slides = useMemo(() => (items.length > 0 ? items : FALLBACK_SLIDES), [items]);
  const current = slides[idx % slides.length];

  useEffect(() => {
    const next = slides[(idx + 1) % slides.length];
    if (next?.media_type === "image") {
      const img = new Image();
      img.decoding = "async";
      img.src = next.url;
    }
  }, [idx, slides]);

  useEffect(() => {
    setIdx((i) => (slides.length ? i % slides.length : 0));
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || current.media_type === "video") return;
    const slideDuration = Math.max(current.duration_ms || HERO_SLIDE_INTERVAL_MS, 3500);
    const t = window.setTimeout(() => setIdx((i) => (i + 1) % slides.length), slideDuration);
    return () => clearTimeout(t);
  }, [idx, slides.length, current.media_type, current.duration_ms]);

  useEffect(() => {
    supabase.from("categories").select("id, name_ar, slug").in("slug", [
      "electronics", "fashion", "beauty", "home", "food", "sports",
    ]).order("display_order").then(({ data }) => setChips(data ?? []));
    Promise.all([
      supabase.from("stores").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]).then(([s, p, c]) => setStats({ stores: s.count ?? 0, products: p.count ?? 0, categories: c.count ?? 0 }));
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
  };

  return (
    <section className="relative min-h-[78vh] overflow-hidden bg-[hsl(209_63%_10%)] pt-16">
      {/* Slideshow — gentle cross-fade only, no zoom/kenburns */}
      <div className="absolute inset-0">
        {slides.map((s, i) => {
          const active = i === idx;
          if (!(active || i === (idx + 1) % slides.length || i === (idx - 1 + slides.length) % slides.length)) return null;
          return (
            <div
              key={s.id}
              className="absolute inset-0 transition-opacity duration-1000 ease-out"
              style={{ opacity: active ? 1 : 0, zIndex: active ? 2 : 1 }}
              aria-hidden={!active}
            >
              {s.media_type === "video" ? (
                <video
                  src={s.url}
                  poster={s.poster_url || undefined}
                  className="h-full w-full object-cover"
                  autoPlay muted loop={slides.length === 1} playsInline preload={active ? "auto" : "metadata"}
                  onEnded={() => slides.length > 1 && setIdx((k) => (k + 1) % slides.length)}
                />
              ) : (
                <img
                  src={s.url}
                  alt={s.title || "مول CIAR"}
                  loading={active ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              )}
            </div>
          );
        })}

        {/* Soft overlay — image fades into page background */}
        <div
          className="absolute inset-0 z-[3] pointer-events-none"
          style={{
            background:
              `linear-gradient(180deg, hsl(209 63% 10% / 0.25) 0%, hsl(209 63% 10% / ${0.15 + (current.overlay_opacity ?? 0.45) * 0.15}) 55%, hsl(209 63% 10% / 0.68) 100%)`,
          }}
        />

        {slides.length > 1 && (
          <div className="absolute bottom-[4.5rem] left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIdx(i)}
                aria-label={`شريحة ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? "w-8 bg-amber-400" : "w-1.5 bg-white/40 hover:bg-amber-200/70"}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Foreground content — تخطيط جانبي تحريري */}
      <div className="container relative z-10 flex min-h-[calc(78vh-4rem)] flex-col justify-center pb-28 pt-10 text-white lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-16 xl:px-24">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex max-w-2xl flex-col items-start gap-4 text-start"
        >
          {current.badge_text && (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md">
              {current.badge_text}
            </span>
          )}
          <h1 className="font-display text-4xl font-black leading-[1.12] drop-shadow-lg md:text-6xl">
            {current.title || "مول CIAR"}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-white/90 drop-shadow md:text-lg">
            {current.subtitle || "كل المتاجر التي تحتاجها في مكان واحد."}
          </p>
<motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="mt-5 flex flex-wrap items-center gap-3"
        >
          <Button
            size="lg"
            className="h-11 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 px-7 font-bold text-slate-950 shadow-lg shadow-amber-500/30 hover:from-amber-400 hover:to-yellow-500"
            onClick={() => navigate("/shop")}
          >
            {t("hero_cta_shop")} <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-11 rounded-full border-white/30 bg-white/10 px-7 font-semibold text-white backdrop-blur hover:bg-white/20 hover:text-white"
            onClick={() => navigate("/stores")}
          >
            {t("hero_cta_stores")}
          </Button>
        </motion.div>
        </motion.div>

        {/* البحث — عناصر حرة أنيقة بلا إطار */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="mt-8 w-full max-w-xl shrink-0 lg:mt-0 lg:max-w-sm xl:max-w-md"
        >
          {/* ترويسة نصية حرة فوق الصورة */}
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 shadow-lg shadow-amber-500/40 ring-2 ring-white/20">
              <Search className="h-3.5 w-3.5 text-slate-950" />
            </span>
            <div>
              <p className="text-sm font-bold text-white drop-shadow-md">{t("hero_search_title")}</p>
              <p className="text-[11px] text-white/70 drop-shadow">{stats.products}+ {t("hero_stat_products")} · {stats.stores}+ {t("hero_stat_stores")}</p>
            </div>
          </div>

          {/* حبّة البحث — تطفو بظل ناعم وتوهج ذهبي عند التركيز */}
          <form onSubmit={submitSearch} className="group relative">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-l from-amber-400/40 via-amber-300/10 to-amber-400/40 opacity-0 blur-lg transition-opacity duration-500 group-focus-within:opacity-100" />
            <div className="relative flex items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_40px_-6px_hsl(209_63%_5%/0.5)] transition duration-300 group-focus-within:shadow-[0_8px_50px_-4px_hsl(42_85%_48%/0.45)]">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("hero_search_ph")}
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 md:text-base"
              />
              <button
                type="submit"
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-md shadow-amber-500/25 transition hover:scale-[1.03] hover:from-amber-400 hover:to-yellow-500 active:scale-95"
              >
                <Search className="h-3.5 w-3.5" />
                {t("hero_search_btn")}
              </button>
            </div>
          </form>

          {/* اقتراحات عائمة بلا إطار — نصوص ذهبية تتضخم عند التمرير */}
          <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2">
            <span className="me-1 text-[11px] font-medium text-white/60 drop-shadow">{t("hero_try")}</span>
            {["عطر فاخر", "ساعة رجالية", "قهوة مختصة", "عسل سدر"].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => navigate(`/shop?q=${encodeURIComponent(q)}`)}
                className="group/sug relative px-2.5 py-1 text-[12px] font-medium text-white/85 drop-shadow transition hover:text-amber-200"
              >
                {q}
                <span className="absolute inset-x-2.5 -bottom-0.5 h-px origin-right scale-x-0 bg-gradient-to-l from-amber-300 to-transparent transition-transform duration-300 group-hover/sug:scale-x-100" />
              </button>
            ))}
          </div>
        </motion.div>

      </div>

      {/* الشريط السفلي — الإحصائيات على طرف والأقسام على الطرف الآخر */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.45, ease: "easeOut" }}
        className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-black/20 backdrop-blur-md"
      >
        <div className="container flex items-center justify-between gap-4 py-3.5">
          {/* الإحصائيات — الطرف الأول */}
          <div className="flex shrink-0 items-center gap-4 md:gap-8">
            {[
              { icon: StoreIcon, n: stats.stores, label: t("hero_stat_stores") },
              { icon: Package, n: stats.products, label: t("hero_stat_products") },
              { icon: Grid3X3, n: stats.categories, label: t("hero_stat_cats") },
            ].map((it, i) => (
              <span key={i} className="flex items-center gap-2.5">
                {i > 0 && <span className="me-1 h-6 w-px bg-gradient-to-b from-transparent via-amber-300/30 to-transparent md:me-3" />}
                <it.icon className="h-4 w-4 text-amber-300/90" />
                <span className="flex items-baseline gap-1.5">
                  <b className="font-display text-lg font-bold text-white md:text-xl">{it.n}</b>
                  <span className="hidden text-[10px] font-medium tracking-wide text-white/60 sm:inline">{it.label}</span>
                </span>
              </span>
            ))}
          </div>

          {/* الأقسام الشائعة — الطرف الآخر */}
          {chips.length > 0 && (
            <div className="flex min-w-0 items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="shrink-0 text-[11px] text-white/60">{t("popular_label")}</span>
              {chips.map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate(c.slug ? `/category/${c.slug}` : "/categories")}
                  className="shrink-0 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/85 transition hover:border-amber-300/60 hover:bg-amber-400/15 hover:text-white"
                >
                  {c.name_ar}
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
