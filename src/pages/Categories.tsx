import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Store as StoreIcon, ShoppingBag, ArrowLeft, Layers } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryImage } from "@/lib/category-images";

type Category = {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string | null;
  parent_id: string | null;
};

const Categories = () => {
  const [cats, setCats] = useState<Category[]>([]);
  const [storeCounts, setStoreCounts] = useState<Record<string, number>>({});
  const [productCounts, setProductCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    document.title = "الأقسام — مول CIAR";
    let alive = true;
    const load = async () => {
      setLoading(true);
      const [{ data: catsData }, { data: storesData }, { data: prodData }] = await Promise.all([
        supabase.from("categories").select("*").order("display_order"),
        supabase.from("stores").select("category_id").eq("approval_status", "approved").eq("suspended", false),
        supabase.from("products").select("category_id").eq("is_active", true),
      ]);
      if (!alive) return;
      const sCounts: Record<string, number> = {};
      (storesData ?? []).forEach((s: any) => {
        if (s.category_id) sCounts[s.category_id] = (sCounts[s.category_id] ?? 0) + 1;
      });
      const pCounts: Record<string, number> = {};
      (prodData ?? []).forEach((p: any) => {
        if (p.category_id) pCounts[p.category_id] = (pCounts[p.category_id] ?? 0) + 1;
      });
      setCats((catsData as Category[]) ?? []);
      setStoreCounts(sCounts);
      setProductCounts(pCounts);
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
    const rollup: Record<string, { stores: number; products: number }> = {};
    cats.forEach((c) => {
      rollup[c.id] = { stores: storeCounts[c.id] ?? 0, products: productCounts[c.id] ?? 0 };
    });
    roots.forEach((r) => {
      (childrenOf[r.id] ?? []).forEach((k) => {
        rollup[r.id].stores += storeCounts[k.id] ?? 0;
        rollup[r.id].products += productCounts[k.id] ?? 0;
      });
    });
    return { roots, childrenOf, rollup };
  }, [cats, storeCounts, productCounts]);

  const filteredRoots = useMemo(() => {
    const term = q.trim();
    if (!term) return roots;
    return roots.filter((r) => {
      const inRoot = (r.name_ar ?? "").includes(term) || (r.name ?? "").toLowerCase().includes(term.toLowerCase());
      const inKids = (childrenOf[r.id] ?? []).some(
        (k) => (k.name_ar ?? "").includes(term) || (k.name ?? "").toLowerCase().includes(term.toLowerCase())
      );
      return inRoot || inKids;
    });
  }, [roots, childrenOf, q]);

  const totalStores = Object.values(storeCounts).reduce((a, b) => a + b, 0);
  const totalProducts = Object.values(productCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ الترويسة التحريرية ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-24 pt-32">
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
              أقسام <span className="bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">المول</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300/80">
              كل قسم عالم مستقل — متاجره ومنتجاته وعروضه في مكان واحد
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300/70">
              <span><b className="font-display text-xl text-amber-300">{roots.length}</b> قسم رئيسي</span>
              <span><b className="font-display text-xl text-amber-300">{totalStores}</b> متجر</span>
              <span><b className="font-display text-xl text-amber-300">{totalProducts}</b> منتج</span>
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
              placeholder="ابحث عن قسم — إلكترونيات، أزياء، عطور..."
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

      {/* ═══ بطاقات الأقسام — تحريرية مصوّرة ═══ */}
      <main className="container py-10">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
          </div>
        ) : filteredRoots.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-28 text-center">
            <Layers className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
            <div className="font-display text-xl font-bold">لا توجد أقسام تطابق بحثك</div>
            <div className="mt-2 text-sm text-muted-foreground">جرّب كلمة أخرى</div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRoots.map((r, i) => {
              const kids = childrenOf[r.id] ?? [];
              const totals = rollup[r.id] ?? { stores: 0, products: 0 };
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: Math.min((i % 6) * 0.06, 0.35) }}
                >
                  <div className="group overflow-hidden rounded-3xl border border-border/40 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-[0_24px_50px_-20px_rgba(15,42,67,0.3)]">
                    {/* الصورة */}
                    <Link to={`/category/${r.slug ?? r.id}`} className="relative block aspect-[16/9] overflow-hidden">
                      <img
                        src={categoryImage(r.slug)}
                        alt={r.name_ar ?? r.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(209_63%_8%)]/85 via-[hsl(209_63%_10%)]/25 to-transparent" />
                      {/* خط ذهبي يظهر عند التمرير */}
                      <span className="absolute bottom-0 right-0 h-[3px] w-0 bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-500 group-hover:w-full" />
                      <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.3em] text-amber-300/90">SECTION {String(i + 1).padStart(2, "0")}</div>
                          <h3 className="mt-1 font-display text-2xl font-black text-white">{r.name_ar ?? r.name}</h3>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-all duration-300 group-hover:bg-amber-400 group-hover:text-[hsl(209_63%_14%)]">
                          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                        </span>
                      </div>
                    </Link>

                    {/* التفاصيل */}
                    <div className="p-4">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <StoreIcon className="h-3.5 w-3.5 text-amber-500" />
                          <b className="text-foreground">{totals.stores}</b> متجر
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />
                          <b className="text-foreground">{totals.products}</b> منتج
                        </span>
                      </div>

                      {/* الأقسام الفرعية كشرائح ذهبية */}
                      {kids.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/50 pt-3">
                          {kids.slice(0, 5).map((k) => (
                            <Link
                              key={k.id}
                              to={`/category/${k.slug ?? k.id}`}
                              className="rounded-full border border-border/70 bg-secondary/40 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-all hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-700 dark:hover:text-amber-300"
                            >
                              {k.name_ar ?? k.name}
                            </Link>
                          ))}
                          {kids.length > 5 && (
                            <Link
                              to={`/category/${r.slug ?? r.id}`}
                              className="rounded-full px-2.5 py-1 text-[11px] font-bold text-amber-600 transition hover:underline dark:text-amber-400"
                            >
                              +{kids.length - 5} أخرى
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
