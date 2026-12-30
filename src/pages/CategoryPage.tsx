import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ProductCard from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import * as Icons from "lucide-react";
import {
  Layers, Store as StoreIcon, ShoppingBag, ChevronLeft, Flame,
  BadgePercent, Star, ArrowUpDown, Sparkles, ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { categoryImage } from "@/lib/category-images";
import { useCart } from "@/hooks/useCart";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "react-router-dom";
import { formatYER } from "@/lib/format";

type Category = {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string | null;
  icon: string | null;
  parent_id: string | null;
  description?: string | null;
};

const pct = (p: any) =>
  p.discount_price && Number(p.discount_price) < Number(p.price)
    ? Math.round((1 - Number(p.discount_price) / Number(p.price)) * 100)
    : 0;

const SORTS = [
  { value: "newest", key: "sort_newest" },
  { value: "discount", key: "sort_discount" },
  { value: "rating", key: "sort_rating" },
  { value: "price_asc", key: "sort_price_low" },
];

const CategoryPage = () => {
  const { t } = useI18n();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<Category | null>(null);
  const [parent, setParent] = useState<Category | null>(null);
  const [children, setChildren] = useState<Category[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);

  // فلاتر تفاعلية
  const [subFilter, setSubFilter] = useState<string | null>(null); // id قسم فرعي أو null=الكل
  const [dealsOnly, setDealsOnly] = useState(false);
  const [sort, setSort] = useState("newest");
  const [visible, setVisible] = useState(24);
  const chipsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!slug) return;
      setLoading(true);
      setSubFilter(null);

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
      const { data: cat } = await supabase
        .from("categories")
        .select("*")
        .or(isUuid ? `slug.eq.${slug},id.eq.${slug}` : `slug.eq.${slug}`)
        .maybeSingle();

      if (!alive) return;
      if (!cat) {
        setCategory(null);
        setLoading(false);
        return;
      }
      setCategory(cat as Category);

      if (cat.parent_id) {
        const { data: p } = await supabase.from("categories").select("*").eq("id", cat.parent_id).maybeSingle();
        if (alive) setParent((p as Category) ?? null);
      } else {
        setParent(null);
      }

      const { data: kids } = await supabase
        .from("categories")
        .select("*")
        .eq("parent_id", cat.id)
        .order("display_order");
      if (!alive) return;
      setChildren((kids as Category[]) ?? []);

      const ids = [cat.id, ...((kids as any[]) ?? []).map((k) => k.id)];

      const { data: prods } = await supabase
        .from("products")
        .select("id, name, price, discount_price, images, rating, reviews_count, stock, store_id, category_id, is_active, created_at")
        .in("category_id", ids)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(200);
      if (!alive) return;
      setProducts(prods ?? []);

      const productStoreIds = Array.from(new Set((prods ?? []).map((p: any) => p.store_id).filter(Boolean)));
      const { data: directStores } = await supabase
        .from("stores")
        .select("id, name, slug, logo_url, cover_url, description, rating, city, theme_color, category_id")
        .in("category_id", ids)
        .eq("approval_status", "approved")
        .eq("suspended", false)
        .limit(60);

      let extraStores: any[] = [];
      const missingIds = productStoreIds.filter((sid) => !(directStores ?? []).some((s: any) => s.id === sid));
      if (missingIds.length > 0) {
        const { data: viaProducts } = await supabase
          .from("stores")
          .select("id, name, slug, logo_url, cover_url, description, rating, city, theme_color, category_id")
          .in("id", missingIds)
          .eq("approval_status", "approved")
          .eq("suspended", false);
        extraStores = viaProducts ?? [];
      }
      if (!alive) return;
      setStores([...(directStores ?? []), ...extraStores]);
      setLoading(false);
    };
    load();
    return () => { alive = false; };
  }, [slug]);

  const Icon = useMemo(() => {
    const name = category?.icon;
    return (name && (Icons as any)[name]) || Layers;
  }, [category]);

  // الفلترة والفرز
  const filtered = useMemo(() => {
    let list = products;
    if (subFilter) list = list.filter((p) => p.category_id === subFilter);
    if (dealsOnly) list = list.filter((p) => pct(p) > 0);
    const sorted = [...list];
    if (sort === "discount") sorted.sort((a, b) => pct(b) - pct(a));
    else if (sort === "rating") sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    else if (sort === "price_asc") sorted.sort((a, b) => Number(a.discount_price ?? a.price) - Number(b.discount_price ?? b.price));
    return sorted;
  }, [products, subFilter, dealsOnly, sort]);

  const spotlight = sort === "newest" && !subFilter && !dealsOnly
    ? filtered.filter((p) => pct(p) > 0).sort((a, b) => pct(b) - pct(a))[0]
    : null;
  const gridItems = spotlight ? filtered.filter((p) => p.id !== spotlight.id) : filtered;
  const shown = gridItems.slice(0, visible);
  const dealsCount = useMemo(() => products.filter((p) => pct(p) > 0).length, [products]);

  const scrollChips = (dir: number) => chipsRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });

  if (!loading && !category) {
    return (
      <div className="container py-20 text-center">
        <Layers className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">{t("no_match")}</h1>
        <Link to="/categories">
          <Button variant="hero" className="mt-4">{t("sec_all_cats")}</Button>
        </Link>
      </div>
    );
  }

  const bgImg = categoryImage(category?.slug);

  return (
    <div className="pb-20">
      {/* ═══ ترويسة تحريرية بصورة القسم ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-16 pt-32">
        {/* خلفية مصوّرة للقسم */}
        <div className="absolute inset-0" aria-hidden>
          <img src={bgImg} alt="" className="h-full w-full object-cover opacity-100" />
          <div className="absolute inset-0 bg-[hsl(209_63%_10%)] opacity-[0.55]" />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, hsl(209 63% 10% / 0.3) 0%, hsl(209 63% 10% / 0.15) 45%, hsl(209 63% 10% / 0.88) 100%)" }}
          />
        </div>
        {/* علامة مائية */}
        <div aria-hidden className="pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[20vw] font-black leading-none tracking-tighter text-transparent opacity-[0.05] lg:text-[15rem]"
          style={{ WebkitTextStroke: "1.5px rgb(222 202 150 / 0.9)" }}>
          MALL
        </div>

        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            {/* مسار التنقل داخل الترويسة */}
            <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] text-white/60">
              <Link to="/" className="transition hover:text-amber-300">{t("nav_home")}</Link>
              <ChevronLeft className="h-3 w-3" />
              <Link to="/categories" className="transition hover:text-amber-300">{t("nav_categories")}</Link>
              {parent && (
                <>
                  <ChevronLeft className="h-3 w-3" />
                  <Link to={`/category/${parent.slug ?? parent.id}`} className="transition hover:text-amber-300">
                    {parent.name_ar ?? parent.name}
                  </Link>
                </>
              )}
              <ChevronLeft className="h-3 w-3" />
              <span className="font-bold text-amber-300">{category?.name_ar ?? category?.name}</span>
            </nav>

            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-amber-300/90">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
              CATEGORY — {category?.slug?.toUpperCase() ?? ""}
            </div>
            <h1 className="mt-3 flex items-center gap-4 font-display text-5xl font-black leading-[1.1] text-white md:text-7xl">
              {category?.name_ar ?? category?.name ?? "..."}
              <span className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-400/10 backdrop-blur md:flex">
                <Icon className="h-7 w-7 text-amber-300" />
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-white/80">
              {category?.description ?? t("categories_subtitle")}
            </p>

            {/* إحصائيات حية */}
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-white/75 md:gap-7 md:text-sm">
              <span className="flex items-center gap-1.5">
                <ShoppingBag className="h-4 w-4 text-amber-300" />
                <b className="font-display text-lg text-white md:text-xl">{products.length}</b> {t("stat_deals")}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[#FB923C]" />
                <b className="font-display text-lg text-[#FB923C] md:text-xl">{dealsCount}</b> {t("stat_discounts")}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <StoreIcon className="h-4 w-4 text-amber-300" />
                <b className="font-display text-lg text-white md:text-xl">{stores.length}</b> {t("stat_stores")}
              </span>
              {children.length > 0 && (
                <>
                  <span className="h-4 w-px bg-white/15" />
                  <span className="flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-amber-300" />
                    <b className="font-display text-lg text-white md:text-xl">{children.length}</b> {t("stat_branches")}
                  </span>
                </>
              )}
            </div>
          </motion.div>
        </div>
        <div className="glow-line-gold absolute inset-x-0 bottom-0 opacity-70" />
      </section>

      {/* ═══ شريط فلاتر لاصق ═══ */}
      <div className="sticky top-14 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="container relative flex items-center gap-2 py-3">
          {children.length > 0 && (
            <>
              <button
                onClick={() => scrollChips(1)}
                className="absolute -start-1 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-lg md:flex"
                aria-label="تمرير"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div ref={chipsRef} className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
                <button
                  onClick={() => setSubFilter(null)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all duration-300 ${
                    !subFilter
                      ? "bg-gradient-to-l from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/25"
                      : "border border-border bg-card text-muted-foreground hover:border-amber-400/50 hover:text-foreground"
                  }`}
                >
                  الكل
                </button>
                {children.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSubFilter(subFilter === c.id ? null : c.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all duration-300 ${
                      subFilter === c.id
                        ? "bg-gradient-to-l from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/25"
                        : "border border-border bg-card text-muted-foreground hover:border-amber-400/50 hover:text-foreground"
                    }`}
                  >
                    {c.name_ar ?? c.name}
                  </button>
                ))}
              </div>
              <button
                onClick={() => scrollChips(-1)}
                className="absolute -end-1 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-lg md:flex"
                aria-label="تمرير"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </>
          )}

          {/* عروض فقط + فرز */}
          <div className="flex shrink-0 items-center gap-2 ms-auto">
            <button
              onClick={() => setDealsOnly((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all duration-300 ${
                dealsOnly
                  ? "bg-gradient-to-l from-[#F97316] to-[#EA580C] text-white shadow-lg shadow-orange-500/25"
                  : "border border-border bg-card text-muted-foreground hover:border-[#F97316]/50 hover:text-foreground"
              }`}
            >
              <BadgePercent className="h-3.5 w-3.5" />
              {t("deals_only")}
            </button>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none rounded-full border border-border bg-card py-2 pe-8 ps-4 text-xs font-bold text-foreground outline-none transition hover:border-amber-400/50"
              >
                {SORTS.map((o) => (
                  <option key={o.value} value={o.value}>{t(o.key)}</option>
                ))}
              </select>
              <ArrowUpDown className="pointer-events-none absolute end-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-8 space-y-14">
        {/* ═══ عرض الصدارة — أكبر خصم في القسم ═══ */}
        {spotlight && !loading && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/5"
          >
            <div className="grid md:grid-cols-2">
              <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[340px] md:max-h-[420px]">
                <img src={spotlight.images?.[0]} alt={spotlight.name} className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute end-4 top-4 flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#F97316] to-[#EA580C] px-3.5 py-1.5 text-sm font-black text-white shadow-lg shadow-orange-500/40">
                  <Flame className="h-4 w-4" /> خصم {pct(spotlight)}%
                </span>
              </div>
              <div className="flex flex-col justify-center p-6 md:p-10">
                <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-[#F97316]">
                  <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#F97316]/70" />
                  TOP DEAL — {t("top_deal")}
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(spotlight.rating ?? 0).toFixed(1)} ({spotlight.reviews_count ?? 0} تقييم)
                </div>
                <h2 className="mt-2 font-display text-2xl font-black leading-snug text-foreground md:text-3xl">{spotlight.name}</h2>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-display text-3xl font-black text-primary">{formatYER(Number(spotlight.discount_price))}</span>
                  <span className="text-sm text-muted-foreground line-through">{formatYER(Number(spotlight.price))}</span>
                  <span className="rounded-full bg-[#F97316]/10 px-2.5 py-1 text-xs font-bold text-[#F97316]">
                    {t("you_save")} {formatYER(Number(spotlight.price) - Number(spotlight.discount_price))}
                  </span>
                </div>
                <div className="mt-6 flex gap-3">
                  <Button
                    variant="hero"
                    size="lg"
                    className="flex-1 rounded-full font-bold"
                    onClick={() => addToCart(spotlight)}
                  >
                    {t("add_cart")}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full"
                    onClick={() => navigate(`/product/${spotlight.id}`)}
                  >
                    {t("view_details")}
                  </Button>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* ═══ شبكة العروض ═══ */}
        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
                {subFilter ? (children.find((c) => c.id === subFilter)?.name_ar ?? "") : "THE COLLECTION"}
              </div>
              <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">
                {filtered.length} {t("stat_deals")}{dealsOnly ? " — " + t("deals_only") : ""}
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-14 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <p className="mt-3 text-muted-foreground">{t("no_results")}</p>
              {(subFilter || dealsOnly) && (
                <button
                  onClick={() => { setSubFilter(null); setDealsOnly(false); }}
                  className="mt-2 text-xs font-bold text-amber-600 hover:underline"
                >
                  مسح الفلاتر
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {shown.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: (i % 5) * 0.05 }}
                  >
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
              {visible < gridItems.length && (
                <div className="mt-8 text-center">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-10"
                    onClick={() => setVisible((v) => v + 24)}
                  >
                    {t("load_more")} — {gridItems.length - visible} {t("remaining")}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>

        {/* ═══ متاجر القسم — بطاقات أنيقة ═══ */}
        {(stores.length > 0 || loading) && (
          <section>
            <div className="mb-5">
              <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
                CATEGORY STORES
              </div>
              <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">
                متاجر هذا القسم
              </h2>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-44 rounded-3xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {stores.map((s, i) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: (i % 3) * 0.07 }}
                  >
                    <Link to={`/store/${s.slug ?? s.id}`} className="group block">
                      <div className="overflow-hidden rounded-3xl border border-border bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-2xl hover:shadow-primary/10">
                        {/* الغلاف */}
                        <div className="relative h-28 overflow-hidden bg-[hsl(209_63%_10%)]">
                          {s.cover_url && (
                            <img src={s.cover_url} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          <div className="absolute end-3 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-bold text-amber-300 backdrop-blur">
                            <Star className="h-3 w-3 fill-amber-300" /> {Number(s.rating ?? 0).toFixed(1)}
                          </div>
                        </div>
                        {/* الشعار والاسم */}
                        <div className="relative flex items-end gap-3 px-4 pb-4">
                          <div className="-mt-8 h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-[3px] border-card bg-card shadow-lg">
                            {s.logo_url ? (
                              <img src={s.logo_url} alt={s.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-amber-600/10">
                                <StoreIcon className="h-6 w-6 text-amber-500" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1 pb-1">
                            <h3 className="truncate font-display text-base font-bold text-foreground transition group-hover:text-amber-600">{s.name}</h3>
                            <p className="truncate text-xs text-muted-foreground">
                              {s.city ? `${s.city} · ` : ""}{s.description ?? "متجر موثّق في المول"}
                            </p>
                          </div>
                          <span className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition group-hover:border-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950">
                            <ChevronLeft className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ═══ الأقسام الفرعية — بطاقات مصوّرة ═══ */}
        {children.length > 0 && (
          <section>
            <div className="mb-5">
              <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
                SUB-SECTIONS
              </div>
              <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">تصفّح الفروع</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {children.map((c, i) => {
                const Sub = ((c.icon && (Icons as any)[c.icon]) || Layers) as any;
                return (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: i * 0.04 }}
                  >
                    <Link to={`/category/${c.slug ?? c.id}`} className="group block">
                      <div className="relative overflow-hidden rounded-2xl border border-border transition-all duration-500 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-xl">
                        <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(209_63%_10%)]">
                          <img
                            src={categoryImage(c.slug)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(209_63%_10%/0.9)] to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
                            <span className="text-xs font-bold text-white">{c.name_ar ?? c.name}</span>
                            <Sub className="h-4 w-4 text-amber-300" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
