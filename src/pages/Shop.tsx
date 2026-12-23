import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, PackageSearch, SlidersHorizontal, Check } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/shop/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

const SORTS = [
  { value: "featured", label: "المختارات المميزة" },
  { value: "newest", label: "وصل حديثاً" },
  { value: "price_asc", label: "السعر — من الأقل" },
  { value: "price_desc", label: "السعر — من الأعلى" },
  { value: "rating", label: "الأعلى تقييماً" },
];

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<string>(params.get("sort") ?? "featured");
  const activeCat = params.get("cat") ?? "";
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollL, setCanScrollL] = useState(false);
  const [canScrollR, setCanScrollR] = useState(false);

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
    if (sort === "price_asc") q = q.order("price", { ascending: true });
    else if (sort === "price_desc") q = q.order("price", { ascending: false });
    else if (sort === "newest") q = q.order("created_at", { ascending: false });
    else if (sort === "rating") q = q.order("rating", { ascending: false });
    else q = q.order("is_featured", { ascending: false }).order("sales_count", { ascending: false });
    q.limit(60).then(({ data }) => { setProducts(data ?? []); setLoading(false); });
  }, [activeCat, search, sort, categories]);

  const roots = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);
  const activeCatName = categories.find((c) => c.id === activeCat)?.name_ar;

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-24 pt-32">
        <div className="dot-pattern absolute inset-0 opacity-30" />
        <div className="mesh-gradient-gold absolute inset-0" />

        {/* علامة مائية ضخمة — حروف مفرّغة */}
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
              {activeCatName ?? (
                <>تسوّق <span className="bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">بذوق</span> مختلف</>
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              قطع منتقاة بعناية من متاجر المول الموثوقة — جودة تستحقها، وأسعار تُحدّث يومياً
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══ بطاقة البحث — تتداخل بين الترويسة والمحتوى ═══ */}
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
              placeholder="عمّ تبحث اليوم؟ عطر، ساعة، قهوة مختصة..."
              className="h-13 w-full rounded-2xl bg-transparent pe-5 ps-13 text-base outline-none transition placeholder:text-muted-foreground/70"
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

      {/* ═══ شرائح الأقسام — جوال فقط ═══ */}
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

      {/* ═══ الجسم: شريط جانبي تحريري + موزاييك منتجات ═══ */}
      <main className="container py-10">
        <div className="flex gap-10">

          {/* الشريط الجانبي — سطح المكتب */}
          <aside className="sticky top-24 hidden h-fit w-60 shrink-0 space-y-8 lg:block">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="font-display text-sm font-black tracking-wide">الأقسام</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => setCat(null)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-all ${!activeCat ? "bg-amber-400/10 font-bold text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                  >
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${!activeCat ? "border-amber-500 bg-amber-500 text-white" : "border-border"}`}>
                      {!activeCat && <Check className="h-2.5 w-2.5" />}
                    </span>
                    كل المنتجات
                  </button>
                </li>
                {roots.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setCat(c.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-all ${activeCat === c.id ? "bg-amber-400/10 font-bold text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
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

            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-display text-sm font-black tracking-wide">الترتيب</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <ul className="space-y-1">
                {SORTS.map((s) => (
                  <li key={s.value}>
                    <button
                      onClick={() => { setSort(s.value); setParams((p) => { p.set("sort", s.value); return p; }); }}
                      className={`w-full rounded-xl px-3 py-2 text-start text-[13px] transition-all ${sort === s.value ? "bg-[hsl(209_63%_16%)] font-bold text-white dark:bg-amber-500 dark:text-[hsl(209_63%_14%)]" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* الموزاييك */}
          <div className="min-w-0 flex-1">
            {!loading && (
              <div className="mb-6 flex items-center gap-3 text-[13px] tracking-wide text-muted-foreground">
                <span className="font-display text-lg font-black text-foreground">{products.length}</span>
                <span>قطعة {activeCatName ? `في ${activeCatName}` : "منتقاة"}</span>
                <span className="h-px flex-1 bg-border/70" />
                <span className="hidden font-bold tracking-[0.25em] text-amber-600/70 sm:block dark:text-amber-400/70">CIAR ÉDITION</span>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border py-28 text-center">
                <PackageSearch className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
                <div className="font-display text-xl font-bold">لا توجد قطع مطابقة</div>
                <div className="mt-2 text-sm text-muted-foreground">جرّب كلمة أخرى أو تصفّح قسماً مختلفاً</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
                {products.map((p, i) => {
                  // المنتجات المميزة تحتل ضعف المساحة — موزاييك تحريري
                  const featured = !!p.is_featured && !search;
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.45, delay: Math.min((i % 8) * 0.05, 0.4) }}
                      className={featured ? "col-span-2 row-span-2" : ""}
                    >
                      <ProductCard product={p} large={featured} />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Shop;
