import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, PackageSearch, SlidersHorizontal, Check, LayoutGrid, Grid3X3, X, BadgePercent, Boxes, Star, Eye, ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/shop/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatYER } from "@/lib/format";
import { useCart } from "@/hooks/useCart";
import { useI18n } from "@/hooks/useI18n";
import { useSiteContent, DEFAULT_PAGE_TEXTS, type PageTextsContent } from "@/hooks/useSiteContent";
import PageHeaderMedia from "@/components/common/PageHeaderMedia";

const SORTS = [
  { value: "featured", key: "sort_featured" },
  { value: "newest", key: "sort_newest" },
  { value: "price_asc", key: "sort_price_low" },
  { value: "price_desc", key: "sort_price_high" },
  { value: "rating", key: "sort_rating" },
];

const Shop = () => {
  const { t } = useI18n();
  const pageTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const customTitle = pageTexts["/shop"]?.title?.trim();
  const customSubtitle = pageTexts["/shop"]?.subtitle?.trim();
  const [params, setParams] = useSearchParams();
  const [raw, setRaw] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<string>(params.get("sort") ?? "featured");
  const activeCat = params.get("cat") ?? "";
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollL, setCanScrollL] = useState(false);
  const [canScrollR, setCanScrollR] = useState(false);
  const { addToCart } = useCart();

  // ─── الميزات الجديدة ───
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [compact, setCompact] = useState(true);
  const [limit, setLimit] = useState(40);
  const [quickView, setQuickView] = useState<any | null>(null);

  useEffect(() => {
    supabase.from("categories").select("*").order("display_order").then(({ data }) => setCategories(data ?? []));
  }, []);

  useEffect(() => {
    setLoading(true);
    let q = supabase.from("products").select("*").eq("is_active", true);
    if (activeCat) {
      const ids = [activeCat, ...categories.filter((c) => c.parent_id === activeCat).map((c) => c.id)];
      q = q.in("category_id", ids);
    }
    if (search) q = q.ilike("name", `%${search}%`);
    if (onSaleOnly) q = q.not("discount_price", "is", null);
    if (inStockOnly) q = q.gt("stock", 0);
    if (topRatedOnly) q = q.gte("rating", 4);
    if (minPrice) q = q.gte("price", Number(minPrice));
    if (maxPrice) q = q.lte("price", Number(maxPrice));
    if (sort === "price_asc") q = q.order("price", { ascending: true });
    else if (sort === "price_desc") q = q.order("price", { ascending: false });
    else if (sort === "newest") q = q.order("created_at", { ascending: false });
    else if (sort === "rating") q = q.order("rating", { ascending: false });
    else q = q.order("is_featured", { ascending: false }).order("sales_count", { ascending: false });
    q.limit(limit).then(({ data }) => { setRaw(data ?? []); setLoading(false); });
  }, [activeCat, search, sort, categories, onSaleOnly, inStockOnly, topRatedOnly, minPrice, maxPrice, limit]);

  // خصم حقيقي (discount_price أقل من price)
  const products = useMemo(
    () => raw.filter((p) => !onSaleOnly || (p.discount_price && Number(p.discount_price) < Number(p.price))),
    [raw, onSaleOnly]
  );

  const roots = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);
  const activeCatName = categories.find((c) => c.id === activeCat)?.name_ar;
  const filtersCount = [onSaleOnly, inStockOnly, topRatedOnly, !!minPrice, !!maxPrice].filter(Boolean).length;

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollL(el.scrollLeft < -8);
    setCanScrollR(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };
  useEffect(updateArrows, [categories]);
  const nudge = (dir: number) => scrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  const setCat = (id: string | null) =>
    setParams((p) => { if (id) p.set("cat", id); else p.delete("cat"); return p; });
  const clearFilters = () => { setOnSaleOnly(false); setInStockOnly(false); setTopRatedOnly(false); setMinPrice(""); setMaxPrice(""); };

  const FilterToggle = ({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: any; label: string }) => (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-all ${active ? "bg-amber-400/10 font-bold text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
    >
      <span className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${active ? "border-amber-500 bg-amber-500 text-white" : "border-border"}`}>
        {active && <Check className="h-2.5 w-2.5" />}
      </span>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-24 pt-32">
        <PageHeaderMedia page="/shop" />
        <div className="dot-pattern absolute inset-0 opacity-30" />
        <div className="mesh-gradient-gold absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[22vw] font-black leading-none tracking-tighter text-transparent opacity-[0.06] lg:text-[16rem]"
          style={{ WebkitTextStroke: "1.5px rgba(222,202,150,0.9)" }}
        >
          CIAR
        </div>
        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-amber-300/90">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
              THE COLLECTION — ٠١
            </div>
            <h1 className="mt-4 font-display text-5xl font-black leading-[1.1] text-white md:text-7xl">
              {activeCatName || customTitle || (
                <>{t("shop_hero_a")} <span className="bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">{t("shop_hero_b")}</span> {t("shop_hero_c")}</>
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              {customSubtitle || "قطع منتقاة بعناية من متاجر المول الموثوقة — جودة تستحقها، وأسعار تُحدّث يومياً"}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══ بطاقة البحث العائمة ═══ */}
      <div className="container relative z-10 -mt-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="rounded-3xl border border-border/50 bg-card/95 p-2.5 shadow-[0_20px_60px_-15px_rgba(15,42,67,0.35)] backdrop-blur-xl"
        >
          <div className="relative">
            <Search className="absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("shop_search_ph")}
              className="w-full rounded-2xl bg-transparent pe-5 text-base outline-none placeholder:text-muted-foreground/70"
              style={{ height: "3.25rem", paddingInlineStart: "3.25rem" }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:bg-secondary/70"
              >
                مسح
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* ═══ شرائح الجوال — أقسام + فلاتر سريعة ═══ */}
      <div className="container mt-6 lg:hidden">
        <div className="relative">
          {canScrollR && (
            <button onClick={() => nudge(-320)} className="absolute -start-1 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-card/95 shadow-md" aria-label="تمرير">
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
          {canScrollL && (
            <button onClick={() => nudge(320)} className="absolute -end-1 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-card/95 shadow-md" aria-label="تمرير">
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <div
            ref={scrollRef}
            onScroll={updateArrows}
            className="flex gap-2 overflow-x-auto scroll-smooth px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              onClick={() => setCat(null)}
              className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-all ${!activeCat ? "border-transparent bg-[hsl(209_63%_16%)] text-white shadow-md dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "border-border bg-card/60 hover:border-amber-400/60"}`}
            >
              الكل
            </button>
            <button
              onClick={() => setOnSaleOnly(!onSaleOnly)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-all ${onSaleOnly ? "border-transparent bg-[#F97316] text-white shadow-md" : "border-border bg-card/60 hover:border-[#F97316]/60"}`}
            >
              <BadgePercent className="h-3.5 w-3.5" />
              العروض
            </button>
            {roots.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-all ${activeCat === c.id ? "border-transparent bg-[hsl(209_63%_16%)] text-white shadow-md dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "border-border bg-card/60 hover:border-amber-400/60"}`}
              >
                {c.name_ar ?? c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ الجسم ═══ */}
      <main className="container py-8">
        <div className="flex gap-8">

          {/* الشريط الجانبي — سطح المكتب */}
          <aside className="sticky top-24 hidden h-fit max-h-[calc(100vh-7rem)] w-60 shrink-0 space-y-6 overflow-y-auto pb-4 lg:block [scrollbar-width:thin]">
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="font-display text-sm font-black tracking-wide">{t("cats_label")}</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <ul className="space-y-0.5">
                <li>
                  <button
                    onClick={() => setCat(null)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-all ${!activeCat ? "bg-amber-400/10 font-bold text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                  >
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${!activeCat ? "border-amber-500 bg-amber-500 text-white" : "border-border"}`}>
                      {!activeCat && <Check className="h-2.5 w-2.5" />}
                    </span>
                    كل العروض
                  </button>
                </li>
                {roots.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setCat(c.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-all ${activeCat === c.id ? "bg-amber-400/10 font-bold text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                    >
                      <span className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${activeCat === c.id ? "border-amber-500 bg-amber-500 text-white" : "border-border"}`}>
                        {activeCat === c.id && <Check className="h-2.5 w-2.5" />}
                      </span>
                      {c.name_ar ?? c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* فلاتر ذكية */}
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="font-display text-sm font-black tracking-wide">{t("smart_filter")}</span>
                <span className="h-px flex-1 bg-border" />
                {filtersCount > 0 && (
                  <button onClick={clearFilters} className="text-[10px] font-bold text-[#F97316] hover:underline">
                    مسح ({filtersCount})
                  </button>
                )}
              </div>
              <div className="space-y-0.5">
                <FilterToggle active={onSaleOnly} onClick={() => setOnSaleOnly(!onSaleOnly)} icon={BadgePercent} label={t("filter_deals")} />
                <FilterToggle active={inStockOnly} onClick={() => setInStockOnly(!inStockOnly)} icon={Boxes} label={t("filter_instock")} />
                <FilterToggle active={topRatedOnly} onClick={() => setTopRatedOnly(!topRatedOnly)} icon={Star} label={t("filter_toprated")} />
              </div>

              {/* نطاق السعر */}
              <div className="mt-4 rounded-2xl border border-border/60 bg-card/60 p-3">
                <div className="mb-2 text-xs font-bold text-foreground/80">{t("price_range")}</div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={t("price_from")}
                    className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-amber-400/70"
                  />
                  <span className="text-muted-foreground">—</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={t("price_to")}
                    className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-amber-400/70"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-display text-sm font-black tracking-wide">{t("sort_label")}</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <ul className="space-y-0.5">
                {SORTS.map((s) => (
                  <li key={s.value}>
                    <button
                      onClick={() => { setSort(s.value); setParams((p) => { p.set("sort", s.value); return p; }); }}
                      className={`w-full rounded-xl px-3 py-2 text-start text-[13px] transition-all ${sort === s.value ? "bg-[hsl(209_63%_16%)] font-bold text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                    >
                      {t(s.key)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* المنتجات */}
          <div className="min-w-0 flex-1">
            {!loading && (
              <div className="mb-5 flex items-center gap-3 text-[13px] tracking-wide text-muted-foreground">
                <span className="font-display text-lg font-black text-foreground">{products.length}</span>
                <span>قطعة {activeCatName ? `في ${activeCatName}` : "منتقاة"}</span>
                <span className="h-px flex-1 bg-border/70" />
                {/* تبديل الكثافة */}
                <div className="flex items-center gap-1 rounded-full border border-border/60 bg-card/60 p-0.5">
                  <button
                    onClick={() => setCompact(false)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition ${!compact ? "bg-[hsl(209_63%_16%)] text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground"}`}
                    aria-label="عرض مريح"
                    title={t("view_comfy")}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setCompact(true)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition ${compact ? "bg-[hsl(209_63%_16%)] text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground"}`}
                    aria-label="عرض مدمج"
                    title={t("view_compact")}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* شارات الفلاتر النشطة */}
            {filtersCount > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {onSaleOnly && <span className="flex items-center gap-1 rounded-full bg-[#F97316]/10 px-3 py-1 text-[11px] font-bold text-[#F97316]">{t("filter_deals")} <X className="h-3 w-3 cursor-pointer" onClick={() => setOnSaleOnly(false)} /></span>}
                {inStockOnly && <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">{t("filter_instock")} <X className="h-3 w-3 cursor-pointer" onClick={() => setInStockOnly(false)} /></span>}
                {topRatedOnly && <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">{t("filter_toprated")} <X className="h-3 w-3 cursor-pointer" onClick={() => setTopRatedOnly(false)} /></span>}
                {(minPrice || maxPrice) && <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">السعر {minPrice || "0"} — {maxPrice || "∞"} <X className="h-3 w-3 cursor-pointer" onClick={() => { setMinPrice(""); setMaxPrice(""); }} /></span>}
              </div>
            )}

            {loading ? (
              <div className={`grid gap-4 ${compact ? "grid-cols-2 md:grid-cols-4 xl:grid-cols-5" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"}`}>
                {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border py-28 text-center">
                <PackageSearch className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
                <div className="font-display text-xl font-bold">{t("no_match")}</div>
                <div className="mt-2 text-sm text-muted-foreground">{t("no_match_sub")}</div>
                {filtersCount > 0 && (
                  <button onClick={clearFilters} className="mt-4 rounded-full bg-[hsl(209_63%_16%)] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#F97316] dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]">
                    مسح كل الفلاتر
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className={`grid gap-4 ${compact ? "grid-cols-2 md:grid-cols-4 xl:grid-cols-5" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"}`}>
                  {products.map((p, i) => (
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

                {/* تحميل المزيد */}
                {products.length >= limit && (
                  <div className="mt-10 text-center">
                    <button
                      onClick={() => setLimit(limit + 40)}
                      className="rounded-full border-2 border-[hsl(209_63%_16%)] px-8 py-3 text-sm font-bold text-[hsl(209_63%_16%)] transition-all hover:bg-[hsl(209_63%_16%)] hover:text-white dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-400 dark:hover:text-[hsl(209_63%_14%)]"
                    >
                      عرض المزيد من القطع
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* ═══ العرض السريع ═══ */}
      <Dialog open={!!quickView} onOpenChange={(o) => !o && setQuickView(null)}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-3xl p-0" dir="rtl">
          {quickView && (
            <div className="grid sm:grid-cols-2">
              <div className="relative aspect-square bg-secondary/20">
                <img src={quickView.images?.[0] ?? "/placeholder.svg"} alt={quickView.name} className="h-full w-full object-cover" />
                {quickView.discount_price && Number(quickView.discount_price) < Number(quickView.price) && (
                  <span className="absolute start-3 top-3 rounded-full bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-white">
                    خصم {Math.round((1 - Number(quickView.discount_price) / Number(quickView.price)) * 100)}%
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

export default Shop;
