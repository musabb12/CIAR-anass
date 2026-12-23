import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, PackageSearch, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/shop/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

const SORTS = [
  { value: "featured", label: "الأكثر تميزاً" },
  { value: "newest", label: "الأحدث" },
  { value: "price_asc", label: "السعر: من الأقل" },
  { value: "price_desc", label: "السعر: من الأعلى" },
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
      // القسم الرئيسي يشمل منتجات أقسامه الفرعية أيضاً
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

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollL(el.scrollLeft < -8);
    setCanScrollR(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };
  useEffect(updateArrows, [categories]);
  const nudge = (dir: number) => scrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  const activeCatName = categories.find((c) => c.id === activeCat)?.name_ar;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ترويسة كحلية فاخرة */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-10 pt-28">
        <div className="dot-pattern absolute inset-0 opacity-40" />
        <div className="mesh-gradient-gold absolute inset-0" />
        <div className="glow-line-gold absolute inset-x-0 bottom-0" />
        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.3em] text-amber-300/80">
              <Sparkles className="h-3.5 w-3.5" />
              CIAR MALL SHOP
            </div>
            <h1 className="font-display text-4xl font-black text-white md:text-5xl">
              {activeCatName ?? "المتجر"}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300/85">
              اكتشف آلاف المنتجات من متاجر المول الموثوقة — بأسعار وعروض محدثة يومياً
            </p>
          </motion.div>

          {/* البحث بارز داخل الترويسة */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative mx-auto mt-7 max-w-2xl"
          >
            <Search className="absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن منتج، عطر، ساعة، قهوة..."
              className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 ps-13 pe-5 text-base text-white shadow-2xl outline-none backdrop-blur-xl transition placeholder:text-slate-400 focus:border-amber-300/50 focus:bg-white/15 focus:ring-4 focus:ring-amber-400/10"
              style={{ paddingInlineStart: "3.25rem" }}
            />
          </motion.div>
        </div>
      </section>

      {/* شريط الفلاتر — لاصق تحت النافبار */}
      <div className="sticky top-14 z-30 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="container flex items-center gap-3 py-3">
          {/* أقسام قابلة للتمرير مع أسهم */}
          <div className="relative min-w-0 flex-1">
            {canScrollR && (
              <button
                onClick={() => nudge(-320)}
                className="absolute -start-1 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-card/95 shadow-md transition hover:border-amber-400/60 hover:text-amber-500 md:flex"
                aria-label="تمرير لليمين"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            {canScrollL && (
              <button
                onClick={() => nudge(320)}
                className="absolute -end-1 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-card/95 shadow-md transition hover:border-amber-400/60 hover:text-amber-500 md:flex"
                aria-label="تمرير لليسار"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            <div
              ref={scrollRef}
              onScroll={updateArrows}
              className="flex gap-2 overflow-x-auto scroll-smooth px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                onClick={() => setParams((p) => { p.delete("cat"); return p; })}
                className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-all duration-300 ${
                  !activeCat
                    ? "border-transparent bg-gradient-to-l from-amber-500 to-amber-400 text-white shadow-[0_4px_14px_-4px_rgba(201,168,106,0.7)]"
                    : "border-border bg-card/60 hover:border-amber-400/60 hover:text-amber-600 dark:hover:text-amber-400"
                }`}
              >
                الكل
              </button>
              {categories.filter((c) => !c.parent_id).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setParams((p) => { p.set("cat", c.id); return p; })}
                  className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-all duration-300 ${
                    activeCat === c.id
                      ? "border-transparent bg-gradient-to-l from-amber-500 to-amber-400 text-white shadow-[0_4px_14px_-4px_rgba(201,168,106,0.7)]"
                      : "border-border bg-card/60 hover:border-amber-400/60 hover:text-amber-600 dark:hover:text-amber-400"
                  }`}
                >
                  {c.name_ar ?? c.name}
                </button>
              ))}
            </div>
          </div>

          {/* الترتيب */}
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setParams((p) => { p.set("sort", e.target.value); return p; }); }}
            className="h-9 shrink-0 rounded-full border border-border bg-card/60 px-4 text-sm font-semibold outline-none transition hover:border-amber-400/60 focus:ring-2 focus:ring-amber-400/30"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* النتائج */}
      <main className="container py-8">
        {!loading && (
          <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
            <PackageSearch className="h-4 w-4 text-amber-500" />
            <span><b className="text-foreground">{products.length}</b> منتج{activeCatName ? ` في قسم ${activeCatName}` : ""}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-24 text-center">
            <PackageSearch className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
            <div className="text-lg font-bold">لا توجد منتجات مطابقة</div>
            <div className="mt-1 text-sm text-muted-foreground">جرّب كلمة بحث مختلفة أو غيّر القسم</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.5) }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Shop;
