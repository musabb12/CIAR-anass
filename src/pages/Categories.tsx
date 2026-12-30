import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Store as StoreIcon, ShoppingBag, ArrowLeft, Layers, LayoutGrid, Rows3, BadgePercent, Flame, ArrowDownAZ, Package } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryImage } from "@/lib/category-images";
import { useSiteContent, DEFAULT_PAGE_TEXTS, type PageTextsContent } from "@/hooks/useSiteContent";
import { useI18n } from "@/hooks/useI18n";
import PageHeaderMedia from "@/components/common/PageHeaderMedia";

type Category = {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string | null;
  parent_id: string | null;
};

type ViewMode = "grid" | "list";
type SortMode = "default" | "stores" | "products" | "alpha" | "deals";

const SORT_OPTIONS: { value: SortMode; label: string; icon: any }[] = [
  { value: "default", label: "الترتيب الافتراضي", icon: Layers },
  { value: "deals", label: "الأكثر عروضاً", icon: BadgePercent },
  { value: "stores", label: "الأكثر متاجر", icon: StoreIcon },
  { value: "alpha", label: "أبجدي", icon: ArrowDownAZ },
];

const Categories = () => {
  const { t: tr } = useI18n();
  const pageTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const customTitle = pageTexts["/categories"]?.title?.trim();
  const customSubtitle = pageTexts["/categories"]?.subtitle?.trim();
  const [cats, setCats] = useState<Category[]>([]);
  const [storeCounts, setStoreCounts] = useState<Record<string, number>>({});
  const [stats, setStats] = useState<Record<string, { products: number; deals: number; thumbs: string[] }>>({});
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [sort, setSort] = useState<SortMode>("default");
  const [dealsOnly, setDealsOnly] = useState(false);

  useEffect(() => {
    document.title = "الأقسام — مول CIAR";
    let alive = true;
    const load = async () => {
      setLoading(true);
      const [{ data: catsData }, { data: storesData }, { data: prodData }] = await Promise.all([
        supabase.from("categories").select("*").order("display_order"),
        supabase.from("stores").select("category_id").eq("approval_status", "approved").eq("suspended", false),
        supabase.from("products").select("category_id,images,discount_price,price").eq("is_active", true).limit(2000),
      ]);
      if (!alive) return;

      const sCounts: Record<string, number> = {};
      (storesData ?? []).forEach((s: any) => {
        if (s.category_id) sCounts[s.category_id] = (sCounts[s.category_id] ?? 0) + 1;
      });

      // إحصاءات + صور مصغّرة حية لكل قسم (تُراكم للأب لاحقاً)
      const direct: Record<string, { products: number; deals: number; thumbs: string[] }> = {};
      (prodData ?? []).forEach((p: any) => {
        if (!p.category_id) return;
        const st = (direct[p.category_id] ??= { products: 0, deals: 0, thumbs: [] });
        st.products++;
        if (p.discount_price && Number(p.discount_price) < Number(p.price)) st.deals++;
        const img = p.images?.[0];
        if (img && !img.endsWith("placeholder.svg") && st.thumbs.length < 4 && !st.thumbs.includes(img)) st.thumbs.push(img);
      });

      setCats((catsData as Category[]) ?? []);
      setStoreCounts(sCounts);
      setStats(direct);
      setLoading(false);
    };
    load();
    return () => { alive = false; };
  }, []);

  const { roots, childrenOf, rollup } = useMemo(() => {
    const roots = cats.filter((c) => !c.parent_id);
    const childrenOf: Record<string, Category[]> = {};
    cats.forEach((c) => {
      if (c.parent_id) (childrenOf[c.parent_id] ??= []).push(c);
    });
    // تجميع إحصاءات الأب = نفسه + أبناؤه
    const rollup: Record<string, { stores: number; products: number; deals: number; thumbs: string[] }> = {};
    roots.forEach((r) => {
      const agg = { stores: storeCounts[r.id] ?? 0, products: stats[r.id]?.products ?? 0, deals: stats[r.id]?.deals ?? 0, thumbs: [...(stats[r.id]?.thumbs ?? [])] };
      (childrenOf[r.id] ?? []).forEach((k) => {
        agg.stores += storeCounts[k.id] ?? 0;
        agg.products += stats[k.id]?.products ?? 0;
        agg.deals += stats[k.id]?.deals ?? 0;
        for (const t of stats[k.id]?.thumbs ?? []) {
          if (agg.thumbs.length < 4 && !agg.thumbs.includes(t)) agg.thumbs.push(t);
        }
      });
      rollup[r.id] = agg;
    });
    return { roots, childrenOf, rollup };
  }, [cats, storeCounts, stats]);

  const filteredRoots = useMemo(() => {
    let list = roots;
    const term = q.trim();
    if (term) {
      list = list.filter((r) => {
        const inRoot = (r.name_ar ?? "").includes(term) || (r.name ?? "").toLowerCase().includes(term.toLowerCase());
        const inKids = (childrenOf[r.id] ?? []).some(
          (k) => (k.name_ar ?? "").includes(term) || (k.name ?? "").toLowerCase().includes(term.toLowerCase())
        );
        return inRoot || inKids;
      });
    }
    if (dealsOnly) list = list.filter((r) => (rollup[r.id]?.deals ?? 0) > 0);
    const sorted = [...list];
    if (sort === "stores") sorted.sort((a, b) => (rollup[b.id]?.stores ?? 0) - (rollup[a.id]?.stores ?? 0));
    else if (sort === "products") sorted.sort((a, b) => (rollup[b.id]?.products ?? 0) - (rollup[a.id]?.products ?? 0));
    else if (sort === "deals") sorted.sort((a, b) => (rollup[b.id]?.deals ?? 0) - (rollup[a.id]?.deals ?? 0));
    else if (sort === "alpha") sorted.sort((a, b) => (a.name_ar ?? a.name).localeCompare(b.name_ar ?? b.name, "ar"));
    return sorted;
  }, [roots, childrenOf, q, dealsOnly, sort, rollup]);

  const totalStores = Object.values(storeCounts).reduce((a, b) => a + b, 0);
  const totalProducts = Object.values(stats).reduce((a, b) => a + b.products, 0);
  const totalDeals = Object.values(stats).reduce((a, b) => a + b.deals, 0);
  // القسم الأنشط (لشارة "رائج")
  const hottestId = useMemo(() => {
    let best = ""; let bestN = 0;
    Object.entries(rollup).forEach(([id, r]) => { if (r.deals > bestN) { bestN = r.deals; best = id; } });
    return bestN > 0 ? best : "";
  }, [rollup]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-24 pt-32">
        <PageHeaderMedia page="/categories" />
        <div className="dot-pattern absolute inset-0 opacity-30" />
        <div className="mesh-gradient-gold absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[20vw] font-black leading-none tracking-tighter text-transparent opacity-[0.06] lg:text-[15rem]"
          style={{ WebkitTextStroke: "1.5px rgba(222,202,150,0.9)" }}
        >
          MALL
        </div>
        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-amber-300/90">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
              MALL SECTIONS
            </div>
            <h1 className="mt-4 font-display text-5xl font-black leading-[1.1] text-white md:text-7xl">
              {customTitle ? customTitle : (
                <>
              أقسام <span className="bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">المول</span>
                            </>
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              {customSubtitle || "كل قسم عالم مستقل — متاجره وعروضه في مكان واحد"}
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300/70">
              <span><b className="font-display text-xl text-amber-300">{roots.length}</b> {tr("main_cats")}</span>
              <span><b className="font-display text-xl text-amber-300">{totalStores}</b> {tr("stores_count")}</span>
              <span><b className="font-display text-xl text-amber-300">{totalProducts}</b> {tr("cat_deals_count")}</span>
              <span className="flex items-center gap-1.5"><Flame className="h-4 w-4 text-[#F97316]" /><b className="font-display text-xl text-[#F97316]">{totalDeals}</b> {tr("active_deals")}</span>
            </div>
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
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr("search_cats")}
              className="w-full rounded-2xl bg-transparent pe-5 text-base outline-none placeholder:text-muted-foreground/70"
              style={{ height: "3.25rem", paddingInlineStart: "3.25rem" }}
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:bg-secondary/70"
              >
                مسح
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* ═══ شريط الأدوات ═══ */}
      <div className="container mt-8">
        <div className="flex flex-wrap items-center gap-3">
          {/* فرز */}
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-full border border-border/60 bg-card/60 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => setSort(o.value)}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-all ${sort === o.value ? "bg-[hsl(209_63%_16%)] text-white shadow-md dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground hover:text-foreground"}`}
              >
                <o.icon className="h-3.5 w-3.5" />
                {o.label}
              </button>
            ))}
          </div>

          {/* فلتر العروض */}
          <button
            onClick={() => setDealsOnly(!dealsOnly)}
            className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-all ${dealsOnly ? "border-transparent bg-[#F97316] text-white shadow-md" : "border-border bg-card/60 hover:border-[#F97316]/60"}`}
          >
            <BadgePercent className="h-3.5 w-3.5" />
            أقسام فيها عروض
          </button>

          <span className="ms-auto" />
          {/* تبديل العرض */}
          <div className="flex items-center gap-1 rounded-full border border-border/60 bg-card/60 p-1">
            <button
              onClick={() => setView("grid")}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${view === "grid" ? "bg-[hsl(209_63%_16%)] text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground"}`}
              aria-label="عرض شبكي" title="عرض شبكي"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${view === "list" ? "bg-[hsl(209_63%_16%)] text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground"}`}
              aria-label="عرض قائمة" title="عرض قائمة"
            >
              <Rows3 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ═══ الأقسام ═══ */}
      <main className="container py-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
          </div>
        ) : filteredRoots.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-28 text-center">
            <Layers className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
            <div className="font-display text-xl font-bold">{tr("no_cats")}</div>
            <div className="mt-2 text-sm text-muted-foreground">جرّب كلمة أخرى أو ألغِ فلتر العروض</div>
          </div>
        ) : view === "list" ? (
          /* ═══ عرض القائمة ═══ */
          <div className="space-y-3">
            {filteredRoots.map((r, i) => {
              const kids = childrenOf[r.id] ?? [];
              const t = rollup[r.id] ?? { stores: 0, products: 0, deals: 0, thumbs: [] };
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.3) }}
                >
                  <Link
                    to={`/category/${r.slug ?? r.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-border/40 bg-card p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/40 hover:shadow-[0_16px_40px_-16px_rgba(15,42,67,0.25)]"
                  >
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                      <img src={categoryImage(r.slug)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-[hsl(209_63%_10%)]/20" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-lg font-bold">{r.name_ar ?? r.name}</h3>
                        {r.id === hottestId && (
                          <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#F97316]/10 px-2 py-0.5 text-[10px] font-bold text-[#F97316]">
                            <Flame className="h-3 w-3" /> رائج
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                        <span><b className="text-foreground">{t.stores}</b> {tr("stores_count")}</span>
                        <span><b className={t.deals > 0 ? "text-[#F97316]" : "text-foreground"}>{t.deals}</b> {tr("cat_deals_count")}</span>
                        {kids.length > 0 && <span>{kids.length} {tr("branches_count")}</span>}
                      </div>
                    </div>
                    {/* مصغّرات حية */}
                    {t.thumbs.length > 0 && (
                      <div className="hidden items-center md:flex">
                        {t.thumbs.slice(0, 3).map((th, ti) => (
                          <img key={ti} src={th} alt="" loading="lazy" className={`h-10 w-10 rounded-full border-2 border-card object-cover shadow-md ${ti > 0 ? "-ms-3" : ""}`} />
                        ))}
                      </div>
                    )}
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/60 transition-all duration-300 group-hover:border-transparent group-hover:bg-amber-400 group-hover:text-[hsl(209_63%_14%)]">
                      <ArrowLeft className="h-4 w-4" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* ═══ العرض الشبكي — موزاييك: أول قسمين أكبر ═══ */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredRoots.map((r, i) => {
              const kids = childrenOf[r.id] ?? [];
              const t = rollup[r.id] ?? { stores: 0, products: 0, deals: 0, thumbs: [] };
              const wide = i < 2 && !q;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: Math.min((i % 6) * 0.06, 0.35) }}
                  className={wide ? "sm:col-span-2 lg:col-span-2" : ""}
                >
                  <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/40 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-[0_24px_50px_-20px_rgba(15,42,67,0.3)]">
                    {/* الصورة */}
                    <Link to={`/category/${r.slug ?? r.id}`} className={`relative block overflow-hidden ${wide ? "aspect-[16/8]" : "aspect-[16/9]"}`}>
                      <img
                        src={categoryImage(r.slug)}
                        alt={r.name_ar ?? r.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(209_63%_8%)]/85 via-[hsl(209_63%_10%)]/25 to-transparent" />
                      <span className="absolute bottom-0 right-0 h-[3px] w-0 bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-500 group-hover:w-full" />

                      {/* شارات أعلى الصورة */}
                      <div className="absolute start-3 top-3 flex gap-1.5">
                        {r.id === hottestId && (
                          <span className="flex items-center gap-1 rounded-full bg-[#F97316] px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                            <Flame className="h-3 w-3" /> رائج
                          </span>
                        )}
                        {t.deals > 0 && (
                          <span className="flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[10px] font-bold text-amber-300 backdrop-blur">
                            <BadgePercent className="h-3 w-3" /> {t.deals} عرض
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.3em] text-amber-300/90">SECTION {String(i + 1).padStart(2, "0")}</div>
                          <h3 className={`mt-1 font-display font-black text-white ${wide ? "text-3xl" : "text-2xl"}`}>{r.name_ar ?? r.name}</h3>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-all duration-300 group-hover:bg-amber-400 group-hover:text-[hsl(209_63%_14%)]">
                          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                        </span>
                      </div>
                    </Link>

                    {/* التفاصيل */}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <StoreIcon className="h-3.5 w-3.5 text-amber-500" />
                          <b className="text-foreground">{t.stores}</b> {tr("stores_count")}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />
                          <b className="text-foreground">{t.deals}</b> {tr("cat_deals_count")}
                        </span>
                        {/* معاينة حية — مصغّرات منتجات القسم */}
                        {t.thumbs.length > 0 && (
                          <span className="ms-auto flex items-center" title="لمحة من منتجات القسم">
                            {t.thumbs.slice(0, 4).map((th, ti) => (
                              <img
                                key={ti}
                                src={th}
                                alt=""
                                loading="lazy"
                                onError={(e) => { e.currentTarget.style.display = "none"; }}
                                className={`h-8 w-8 rounded-full border-2 border-card object-cover shadow-sm transition-transform duration-300 hover:scale-125 hover:z-10 ${ti > 0 ? "-ms-2.5" : ""}`}
                              />
                            ))}
                          </span>
                        )}
                      </div>

                      {kids.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/50 pt-3">
                          {kids.slice(0, wide ? 8 : 4).map((k) => (
                            <Link
                              key={k.id}
                              to={`/category/${k.slug ?? k.id}`}
                              className="rounded-full border border-border/70 bg-secondary/40 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-all hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-700 dark:hover:text-amber-300"
                            >
                              {k.name_ar ?? k.name}
                            </Link>
                          ))}
                          {kids.length > (wide ? 8 : 4) && (
                            <Link
                              to={`/category/${r.slug ?? r.id}`}
                              className="rounded-full px-2.5 py-1 text-[11px] font-bold text-amber-600 transition hover:underline dark:text-amber-400"
                            >
                              +{kids.length - (wide ? 8 : 4)} أخرى
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Categories;
