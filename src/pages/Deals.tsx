import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, MapPin, Timer, BadgePercent, Star, ShoppingCart, Eye, Sparkles, PackageSearch, X } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import Navbar from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useCountry } from "@/hooks/useCountry";
import { useI18n } from "@/hooks/useI18n";
import { matchesCountry } from "@/lib/countries";
import { formatYER } from "@/lib/format";
import { useCart } from "@/hooks/useCart";
import { useSiteContent, DEFAULT_PAGE_TEXTS, type PageTextsContent } from "@/hooks/useSiteContent";
import PageHeaderMedia from "@/components/common/PageHeaderMedia";

const pct = (p: any) =>
  p.discount_price && Number(p.discount_price) < Number(p.price)
    ? Math.round((1 - Number(p.discount_price) / Number(p.price)) * 100)
    : 0;

const TIERS = [
  { value: 0, key: "all_deals_f" },
  { value: 10, key: "disc10" },
  { value: 25, key: "disc25" },
  { value: 50, key: "disc50" },
];

const SORTS = [
  { value: "discount", key: "sort_discount" },
  { value: "price_asc", key: "sort_price_low" },
  { value: "rating", key: "sort_rating" },
];

/** عدّاد تنازلي حي حتى منتصف الليل — عروض الفلاش اليومية */
const useMidnightCountdown = () => {
  const [left, setLeft] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setLeft({
        h: Math.floor(diff / 3.6e6),
        m: Math.floor((diff % 3.6e6) / 6e4),
        s: Math.floor((diff % 6e4) / 1000),
      });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
};

const Deals = () => {
  const { t } = useI18n();
  const pageTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const customTitle = pageTexts["/deals"]?.title?.trim();
  const customSubtitle = pageTexts["/deals"]?.subtitle?.trim();
  const [all, setAll] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tier, setTier] = useState(0);
  const [sort, setSort] = useState("discount");
  const [quickView, setQuickView] = useState<any | null>(null);
  const { country } = useCountry();
  const { addToCart } = useCart();
  const cd = useMidnightCountdown();

  useEffect(() => {
    document.title = "العروض — مول CIAR";
    supabase.from("products").select("*").gt("discount_price", 0).limit(120)
      .then(({ data }) => { setAll(data ?? []); setLoading(false); });
  }, []);

  // عروض حقيقية فقط (الخصم أقل من السعر) + مطابقة الدولة
  const deals = useMemo(() => {
    let list = all.filter((p) => pct(p) > 0 && matchesCountry(p.tags, country.code));
    if (tier > 0) list = list.filter((p) => pct(p) >= tier);
    const sorted = [...list];
    if (sort === "discount") sorted.sort((a, b) => pct(b) - pct(a));
    else if (sort === "price_asc") sorted.sort((a, b) => Number(a.discount_price) - Number(b.discount_price));
    else if (sort === "rating") sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    return sorted;
  }, [all, country.code, tier, sort]);

  // عرض الصدارة — أكبر خصم (يُستثنى من الشبكة)
  const spotlight = deals[0];
  const rest = deals.slice(1);
  const maxSaving = useMemo(
    () => deals.reduce((m, p) => Math.max(m, Number(p.price) - Number(p.discount_price)), 0),
    [deals]
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية — نار على كحلي ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-20 pt-32">
        <PageHeaderMedia page="/deals" />
        <div className="dot-pattern absolute inset-0 opacity-30" />
        <div className="mesh-gradient-gold absolute inset-0" />
        {/* توهج برتقالي ناري */}
        <div className="absolute -top-24 end-1/4 h-72 w-72 rounded-full bg-[#F97316]/15 blur-[110px]" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-12 left-0 select-none font-display text-[22vw] font-black leading-none tracking-tighter text-transparent opacity-[0.06] lg:text-[16rem]"
          style={{ WebkitTextStroke: "1.5px rgba(249,115,22,0.85)" }}
        >
          DEALS
        </div>

        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-[#FB923C]">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#F97316]" />
              FLASH DEALS — محدودة
            </div>
            <h1 className="mt-4 font-display text-5xl font-black leading-[1.1] text-white md:text-7xl">
              {customTitle ? customTitle : (
                <>
              عروض <span className="bg-gradient-to-l from-[#FDBA74] via-[#F97316] to-[#FDBA74] bg-clip-text text-transparent">حصرية</span>
                            </>
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              {customSubtitle || "خصومات حقيقية من متاجر المول — تتجدد يومياً وتنتهي عند منتصف الليل"}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {/* العد التنازلي */}
              <div className="flex items-center gap-2.5 rounded-2xl border border-[#F97316]/30 bg-[#F97316]/10 px-4 py-2.5 backdrop-blur">
                <Timer className="h-4 w-4 text-[#FB923C]" />
                <span className="text-xs font-semibold text-[#FDBA74]">{t("ends_in")}</span>
                <div className="flex items-center gap-1 font-mono text-sm font-black text-white" dir="ltr">
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5">{String(cd.h).padStart(2, "0")}</span>:
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5">{String(cd.m).padStart(2, "0")}</span>:
                  <span className="rounded-md bg-[#F97316] px-1.5 py-0.5">{String(cd.s).padStart(2, "0")}</span>
                </div>
              </div>
              {/* الدولة */}
              <span className="flex items-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-4 py-2.5 text-xs font-bold text-amber-200 backdrop-blur">
                <MapPin className="h-4 w-4" />
                {country.flag} عروض {country.nameAr}
              </span>
              {/* أعلى توفير */}
              {maxSaving > 0 && (
                <span className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 backdrop-blur">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  وفّر حتى {formatYER(maxSaving)}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ عرض الصدارة — أكبر خصم ═══ */}
      {spotlight && !loading && (
        <div className="container relative z-10 -mt-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="group overflow-hidden rounded-3xl border border-border/50 bg-card shadow-[0_20px_60px_-15px_rgba(15,42,67,0.35)]"
          >
            <div className="grid md:grid-cols-2">
              <Link to={`/product/${spotlight.id}`} className="relative block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[320px]">
                <img
                  src={spotlight.images?.[0] ?? "/placeholder.svg"}
                  alt={spotlight.name}
                  className="absolute h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/10" />
                <span className="absolute start-4 top-4 flex items-center gap-1.5 rounded-full bg-[#F97316] px-3.5 py-1.5 text-sm font-black text-white shadow-xl">
                  <Flame className="h-4 w-4" />
                  خصم {pct(spotlight)}%
                </span>
              </Link>
              <div className="flex flex-col gap-3 p-6 md:p-8">
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[#F97316]">
                  <span className="h-px w-8 bg-[#F97316]/60" />
                  عرض الصدارة — TOP DEAL
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <b className="text-foreground">{Number(spotlight.rating).toFixed(1)}</b>
                  <span>({spotlight.reviews_count} تقييم)</span>
                </div>
                <Link to={`/product/${spotlight.id}`}>
                  <h2 className="font-display text-2xl font-black leading-snug transition-colors hover:text-amber-600 md:text-3xl">
                    {spotlight.name}
                  </h2>
                </Link>
                {spotlight.description && (
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{spotlight.description}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                  <div>
                    <div className="font-display text-3xl font-black text-[hsl(209_63%_16%)] dark:text-amber-300">
                      {formatYER(Number(spotlight.discount_price))}
                    </div>
                    <div className="text-sm text-muted-foreground line-through">{formatYER(spotlight.price)}</div>
                  </div>
                  <span className="rounded-full bg-[#F97316]/10 px-3 py-1.5 text-xs font-black text-[#F97316]">
                    توفير {formatYER(Number(spotlight.price) - Number(spotlight.discount_price))}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => addToCart(spotlight.id)}
                    disabled={spotlight.stock <= 0}
                    className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] text-sm font-bold text-white shadow-lg transition hover:bg-[#EA580C] disabled:opacity-40"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {spotlight.stock > 0 ? "أضف إلى السلة" : "نفذ المخزون"}
                  </button>
                  <button
                    onClick={() => setQuickView(spotlight)}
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

      {/* ═══ شريط الفلاتر ═══ */}
      <div className="sticky top-14 z-30 mt-8 border-y border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="container flex items-center gap-3 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 p-1">
            {TIERS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTier(opt.value)}
                className={`flex h-8 shrink-0 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-all ${tier === opt.value ? "bg-[#F97316] text-white shadow-md" : "text-muted-foreground hover:text-foreground"}`}
              >
                {opt.value > 0 && <BadgePercent className="h-3.5 w-3.5" />}
                {t(opt.key)}
              </button>
            ))}
          </div>
          <span className="ms-auto" />
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 p-1">
            {SORTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSort(s.value)}
                className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-all ${sort === s.value ? "bg-[hsl(209_63%_16%)] text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t(s.key)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ الشبكة ═══ */}
      <main className="container py-8">
        {!loading && deals.length > 0 && (
          <div className="mb-5 flex items-center gap-3 text-[13px] tracking-wide text-muted-foreground">
            <Flame className="h-4 w-4 text-[#F97316]" />
            <span className="font-display text-lg font-black text-foreground">{deals.length}</span>
            <span>عرض نشط {tier > 0 ? `بخصم ${tier}%+` : ""}</span>
            <span className="h-px flex-1 bg-border/70" />
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
          </div>
        ) : rest.length === 0 && !spotlight ? (
          <div className="rounded-3xl border border-dashed border-border py-28 text-center">
            <PackageSearch className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
            <div className="font-display text-xl font-bold">لا توجد عروض في {country.nameAr} حالياً</div>
            <div className="mt-2 text-sm text-muted-foreground">عروض جديدة كل يوم — تابعنا أو بدّل الدولة</div>
          </div>
        ) : rest.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
            لا توجد عروض إضافية بهذا المستوى — جرّب تخفيض نسبة الخصم
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
            {rest.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: Math.min((i % 10) * 0.04, 0.35) }}
              >
                <ProductCard product={p} onQuickView={setQuickView} />
              </motion.div>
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
                {pct(quickView) > 0 && (
                  <span className="absolute start-3 top-3 rounded-full bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-white">
                    خصم {pct(quickView)}%
                  </span>
                )}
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
                  {pct(quickView) > 0 && (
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

export default Deals;
