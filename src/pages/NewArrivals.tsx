import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, Star, ShoppingCart, Eye, PackageSearch, Zap, Clock, CalendarDays, CalendarRange } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import Navbar from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatYER } from "@/lib/format";
import { useCart } from "@/hooks/useCart";
import { useI18n } from "@/hooks/useI18n";
import { useSiteContent, DEFAULT_PAGE_TEXTS, type PageTextsContent } from "@/hooks/useSiteContent";
import PageHeaderMedia from "@/components/common/PageHeaderMedia";

const DAY = 864e5;
const ageDays = (p: any) => (Date.now() - new Date(p.created_at).getTime()) / DAY;

const ageLabel = (p: any) => {
  const d = ageDays(p);
  if (d < 1) return "اليوم";
  if (d < 2) return "أمس";
  if (d < 7) return `منذ ${Math.floor(d)} أيام`;
  if (d < 30) return `منذ ${Math.floor(d / 7)} أسابيع`;
  return `منذ ${Math.floor(d / 30)} أشهر`;
};

const FILTERS = [
  { value: 0, key: "all_new_f", icon: Sparkles },
  { value: 1, key: "today_f", icon: Zap },
  { value: 7, key: "week_f", icon: Clock },
  { value: 30, key: "month_f", icon: CalendarDays },
];

const NewArrivals = () => {
  const { t } = useI18n();
  const pageTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const customTitle = pageTexts["/new-arrivals"]?.title?.trim();
  const customSubtitle = pageTexts["/new-arrivals"]?.subtitle?.trim();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [freshness, setFreshness] = useState(0);
  const [quickView, setQuickView] = useState<any | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    document.title = "الجديد — مول CIAR";
    supabase.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(80)
      .then(({ data }) => { setProducts(data ?? []); setLoading(false); });
  }, []);

  const filtered = useMemo(
    () => (freshness === 0 ? products : products.filter((p) => ageDays(p) <= freshness)),
    [products, freshness]
  );

  // تجميع زمني تحريري
  const groups = useMemo(() => {
    const g: { key: string; label: string; icon: any; items: any[] }[] = [
      { key: "today", label: t("arrived_today2"), icon: Zap, items: [] },
      { key: "week", label: t("week_f"), icon: Clock, items: [] },
      { key: "month", label: t("month_f"), icon: CalendarRange, items: [] },
    ];
    filtered.forEach((p) => {
      const d = ageDays(p);
      if (d < 2) g[0].items.push(p);
      else if (d < 7) g[1].items.push(p);
      else g[2].items.push(p);
    });
    return g.filter((x) => x.items.length > 0);
  }, [filtered]);

  const freshest = filtered[0];
  const restOfFirst = groups.length > 0 ? groups : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-20 pt-32">
        <PageHeaderMedia page="/new-arrivals" />
        <div className="dot-pattern absolute inset-0 opacity-30" />
        <div className="mesh-gradient-gold absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-12 left-0 select-none font-display text-[22vw] font-black leading-none tracking-tighter text-transparent opacity-[0.06] lg:text-[16rem]"
          style={{ WebkitTextStroke: "1.5px rgba(222,202,150,0.9)" }}
        >
          NEW
        </div>
        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-amber-300/90">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
              JUST LANDED — وصل للتو
            </div>
            <h1 className="mt-4 font-display text-5xl font-black leading-[1.1] text-white md:text-7xl">
              {customTitle ? customTitle : (
                <>
              الجديد <span className="bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">أولاً بأول</span>
                            </>
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              {customSubtitle || "أحدث القطع التي رست في متاجر المول — قبل أن يعرف بها أحد"}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300/70">
              <span className="flex items-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-4 py-2.5 text-xs font-bold text-amber-200 backdrop-blur">
                <Sparkles className="h-4 w-4" />
                <b className="font-display text-base text-amber-300">{products.length}</b> قطعة جديدة
              </span>
              {products.filter((p) => ageDays(p) < 2).length > 0 && (
                <span className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 backdrop-blur">
                  <Zap className="h-4 w-4 text-amber-300" />
                  {products.filter((p) => ageDays(p) < 2).length} {t("arrived_today")}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ الأحدث وصولاً — بطاقة البطل ═══ */}
      {freshest && !loading && (
        <div className="container relative z-10 -mt-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="group overflow-hidden rounded-3xl border border-border/50 bg-card shadow-[0_20px_60px_-15px_rgba(15,42,67,0.35)]"
          >
            <div className="grid md:grid-cols-2">
              <Link to={`/product/${freshest.id}`} className="relative block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[320px]">
                <img
                  src={freshest.images?.[0] ?? "/placeholder.svg"}
                  alt={freshest.name}
                  className="absolute h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <span className="absolute start-4 top-4 flex items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-500 to-amber-400 px-3.5 py-1.5 text-sm font-black text-[hsl(209_63%_14%)] shadow-xl">
                  <Zap className="h-4 w-4" />
                  وصل {ageLabel(freshest)}
                </span>
              </Link>
              <div className="flex flex-col gap-3 p-6 md:p-8">
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                  <span className="h-px w-8 bg-amber-400/60" />
                  الأحدث وصولاً — LATEST DROP
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <b className="text-foreground">{Number(freshest.rating).toFixed(1)}</b>
                  <span>({freshest.reviews_count} تقييم)</span>
                </div>
                <Link to={`/product/${freshest.id}`}>
                  <h2 className="font-display text-2xl font-black leading-snug transition-colors hover:text-amber-600 md:text-3xl">
                    {freshest.name}
                  </h2>
                </Link>
                {freshest.description && (
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{freshest.description}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                  <div>
                    <div className="font-display text-3xl font-black text-[hsl(209_63%_16%)] dark:text-amber-300">
                      {formatYER(Number(freshest.discount_price ?? freshest.price))}
                    </div>
                    {freshest.discount_price && Number(freshest.discount_price) < Number(freshest.price) && (
                      <div className="text-sm text-muted-foreground line-through">{formatYER(freshest.price)}</div>
                    )}
                  </div>
                  {freshest.discount_price && Number(freshest.discount_price) < Number(freshest.price) && (
                    <span className="rounded-full bg-[#F97316]/10 px-3 py-1.5 text-xs font-black text-[#F97316]">
                      جديد وبخصم {Math.round((1 - Number(freshest.discount_price) / Number(freshest.price)) * 100)}%
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => addToCart(freshest.id)}
                    disabled={freshest.stock <= 0}
                    className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] text-sm font-bold text-white shadow-lg transition hover:bg-[#EA580C] disabled:opacity-40"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {freshest.stock > 0 ? "أضف إلى السلة" : "نفذ المخزون"}
                  </button>
                  <button
                    onClick={() => setQuickView(freshest)}
                    className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-border px-4 text-sm font-bold transition hover:border-amber-400/70 hover:text-amber-600"
                  >
                    <Eye className="h-4 w-4" />
                    نظرة
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* ═══ فلترة الحداثة ═══ */}
      <div className="sticky top-14 z-30 mt-8 border-y border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="container flex items-center gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFreshness(f.value)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-all ${freshness === f.value ? "border-transparent bg-[hsl(209_63%_16%)] text-white shadow-md dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "border-border bg-card/60 hover:border-amber-400/60"}`}
            >
              <f.icon className="h-3.5 w-3.5" />
              {t(f.key)}
            </button>
          ))}
        </div>
      </div>

      {/* ═══ المجموعات الزمنية ═══ */}
      <main className="container py-10">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-28 text-center">
            <PackageSearch className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
            <div className="font-display text-xl font-bold">{t("no_new_period")}</div>
            <div className="mt-2 text-sm text-muted-foreground">وسّع نطاق الفترة لاستكشاف المزيد</div>
          </div>
        ) : (
          <div className="space-y-12">
            {restOfFirst.map((g, gi) => (
              <section key={g.key}>
                {/* ترويسة المجموعة الزمنية */}
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-600 dark:text-amber-400">
                    <g.icon className="h-4.5 w-4.5" />
                  </span>
                  <h2 className="font-display text-xl font-black">{g.label}</h2>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">{g.items.length}</span>
                  <span className="h-px flex-1 bg-border/70" />
                  {gi === 0 && <span className="hidden font-bold tracking-[0.25em] text-amber-600/70 text-[10px] sm:block dark:text-amber-400/70">FRESH DROP</span>}
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
                  {g.items.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ duration: 0.4, delay: Math.min((i % 10) * 0.04, 0.35) }}
                      className="relative"
                    >
                      {/* شارة عمر القطعة */}
                      <span className="absolute -top-2 end-3 z-10 rounded-full bg-gradient-to-l from-amber-500 to-amber-400 px-2 py-0.5 text-[9px] font-black text-[hsl(209_63%_14%)] shadow-md">
                        {ageLabel(p)}
                      </span>
                      <ProductCard product={p} onQuickView={setQuickView} />
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* ═══ العرض السريع ═══ */}
      <Dialog open={!!quickView} onOpenChange={(o) => !o && setQuickView(null)}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-3xl p-0" dir="rtl">
          {quickView && (
            <div className="grid sm:grid-cols-2">
              <div className="relative aspect-square bg-secondary/20">
                <img src={quickView.images?.[0] ?? "/placeholder.svg"} alt={quickView.name} className="h-full w-full object-cover" />
                <span className="absolute start-3 top-3 rounded-full bg-gradient-to-l from-amber-500 to-amber-400 px-2.5 py-1 text-[11px] font-black text-[hsl(209_63%_14%)]">
                  وصل {ageLabel(quickView)}
                </span>
              </div>
              <div className="flex flex-col gap-3 p-6">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <b className="text-foreground">{Number(quickView.rating).toFixed(1)}</b>
                  <span>({quickView.reviews_count} تقييم)</span>
                </div>
                <h3 className="font-display text-xl font-bold leading-snug">{quickView.name}</h3>
                {quickView.description && (
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{quickView.description}</p>
                )}
                <div className="mt-auto flex items-baseline gap-2 pt-2">
                  <span className="text-2xl font-black text-[hsl(209_63%_16%)] dark:text-amber-300">
                    {formatYER(Number(quickView.discount_price ?? quickView.price))}
                  </span>
                  {quickView.discount_price && Number(quickView.discount_price) < Number(quickView.price) && (
                    <span className="text-sm text-muted-foreground line-through">{formatYER(quickView.price)}</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { addToCart(quickView.id); setQuickView(null); }}
                    disabled={quickView.stock <= 0}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] text-sm font-bold text-white shadow-lg transition hover:bg-[#EA580C] disabled:opacity-40"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {quickView.stock > 0 ? "أضف إلى السلة" : "نفذ المخزون"}
                  </button>
                  <Link
                    to={`/product/${quickView.id}`}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border px-4 text-sm font-bold transition hover:border-amber-400/70 hover:text-amber-600"
                  >
                    <Eye className="h-4 w-4" />
                    التفاصيل
                  </Link>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NewArrivals;
