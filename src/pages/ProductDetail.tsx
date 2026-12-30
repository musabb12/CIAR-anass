import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Heart, ShoppingCart, Star, Store as StoreIcon, Truck, Shield, Minus, Plus,
  ChevronLeft, Share2, Flame, Zap, RotateCcw, X, BadgeCheck, Package,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/shop/ProductCard";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { useAuth } from "@/hooks/useAuth";
import { formatYER } from "@/lib/format";
import { useI18n } from "@/hooks/useI18n";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const pctOf = (p: any) =>
  p.discount_price && Number(p.discount_price) < Number(p.price)
    ? Math.round((1 - Number(p.discount_price) / Number(p.price)) * 100)
    : 0;

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const { addToCart } = useCart();
  const { isInWishlist, toggle } = useWishlist();
  const [product, setProduct] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [category, setCategory] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (!id) return;
    setActiveImg(0);
    window.scrollTo({ top: 0 });
    supabase.from("products").select("*").eq("id", id).maybeSingle().then(async ({ data }) => {
      setProduct(data);
      if (data?.store_id) {
        const { data: s } = await supabase.from("stores").select("*").eq("id", data.store_id).maybeSingle();
        setStore(s);
      }
      if (data?.category_id) {
        const { data: c } = await supabase.from("categories").select("*").eq("id", data.category_id).maybeSingle();
        setCategory(c);
        const { data: rel } = await supabase
          .from("products")
          .select("id, name, price, discount_price, images, rating, reviews_count, stock, store_id, category_id, is_active")
          .eq("category_id", data.category_id)
          .eq("is_active", true)
          .neq("id", id)
          .order("sales_count", { ascending: false })
          .limit(10);
        setRelated(rel ?? []);
      }
    });
    supabase.from("reviews").select("*").eq("product_id", id).order("created_at", { ascending: false }).then(({ data }) => setReviews(data ?? []));
  }, [id]);

  const submitReview = async () => {
    if (!user) return toast.error(t("sign_in_to_review"));
    const { error } = await supabase.from("reviews").upsert({ product_id: id, user_id: user.id, rating: newRating, comment: newComment });
    if (error) toast.error(t("review_send_failed"));
    else {
      toast.success(t("review_thanks"));
      setNewComment("");
      const { data } = await supabase.from("reviews").select("*").eq("product_id", id).order("created_at", { ascending: false });
      setReviews(data ?? []);
    }
  };

  const shareProduct = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product?.name, url });
      else { await navigator.clipboard.writeText(url); toast.success("تم نسخ رابط العرض ✨"); }
    } catch { /* أُلغيت */ }
  };

  const buyNow = () => {
    addToCart(product.id, qty);
    navigate("/cart");
  };

  const reviewStats = useMemo(() => {
    if (!reviews.length) return null;
    const dist = [0, 0, 0, 0, 0];
    let sum = 0;
    for (const r of reviews) {
      const v = Math.min(5, Math.max(1, Math.round(Number(r.rating))));
      dist[5 - v]++;
      sum += Number(r.rating);
    }
    return { avg: sum / reviews.length, dist, total: reviews.length };
  }, [reviews]);

  if (!product) return <div className="min-h-screen bg-background"><Navbar /><div className="container py-20 text-center text-muted-foreground">{t("loading")}</div></div>;

  const price = Number(product.discount_price ?? product.price);
  const discount = pctOf(product);
  const savings = discount > 0 ? Number(product.price) - price : 0;
  const fav = isInWishlist(product.id);
  const lowStock = product.stock > 0 && product.stock <= 10;
  const stockPct = Math.min(100, (product.stock / 30) * 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container pb-16 pt-24">
        {/* مسار التنقل */}
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/" className="transition hover:text-amber-600">{t("nav_home")}</Link>
          <ChevronLeft className="h-3 w-3" />
          <Link to="/shop" className="transition hover:text-amber-600">{t("nav_mall")}</Link>
          {category && (
            <>
              <ChevronLeft className="h-3 w-3" />
              <Link to={`/category/${category.slug ?? category.id}`} className="transition hover:text-amber-600">
                {category.name_ar ?? category.name}
              </Link>
            </>
          )}
          <ChevronLeft className="h-3 w-3" />
          <span className="max-w-[200px] truncate font-bold text-foreground">{product.name}</span>
        </nav>

        <div className="mb-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* ═══ المعرض ═══ */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border border-border bg-secondary/20 shadow-xl shadow-primary/5"
              onClick={() => setLightbox(true)}
            >
              <img
                src={product.images?.[activeImg] ?? "/placeholder.svg"}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
              {/* شارات */}
              <div className="absolute end-4 top-4 flex flex-col gap-2">
                {discount > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#F97316] to-[#EA580C] px-3.5 py-1.5 text-sm font-black text-white shadow-lg shadow-orange-500/40">
                    <Flame className="h-4 w-4" /> خصم {discount}%
                  </span>
                )}
                {product.stock <= 0 && (
                  <span className="rounded-full bg-slate-900/80 px-3.5 py-1.5 text-sm font-bold text-white backdrop-blur">نفدت الكمية</span>
                )}
              </div>
              {/* تلميح التكبير */}
              <span className="absolute bottom-4 start-4 rounded-full bg-black/40 px-3 py-1.5 text-[11px] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                {t("click_zoom")}
              </span>
            </motion.div>

            {product.images?.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {product.images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeImg === i ? "border-amber-500 shadow-lg shadow-amber-500/20" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ═══ المعلومات ═══ */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            {/* بطاقة المتجر المصغرة */}
            {store && (
              <Link
                to={`/store/${store.slug ?? store.id}`}
                className="group mb-5 flex w-fit items-center gap-2.5 rounded-full border border-border bg-card py-1.5 pe-4 ps-1.5 transition hover:border-amber-400/50 hover:shadow-md"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-500/20 to-amber-600/10">
                  {store.logo_url ? <img src={store.logo_url} alt="" className="h-full w-full object-cover" /> : <StoreIcon className="h-3.5 w-3.5 text-amber-500" />}
                </span>
                <span className="text-sm font-bold text-foreground transition group-hover:text-amber-600">{store.name}</span>
                {store.is_verified && <BadgeCheck className="h-4 w-4 text-amber-500" />}
                <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground transition group-hover:-translate-x-0.5" />
              </Link>
            )}

            <h1 className="font-display text-3xl font-black leading-snug text-foreground md:text-4xl">{product.name}</h1>

            {/* دليل اجتماعي */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="flex items-center gap-1.5">
                <span className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.round(Number(product.rating)) ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                  ))}
                </span>
                <b className="font-display">{Number(product.rating).toFixed(1)}</b>
                <span className="text-muted-foreground">({product.reviews_count})</span>
              </span>
              <span className="h-3.5 w-px bg-border" />
              <span className="flex items-center gap-1 text-muted-foreground">
                <Zap className="h-3.5 w-3.5 text-amber-500" /> {product.sales_count} عملية شراء
              </span>
            </div>

            {/* كتلة السعر */}
            <div className="mt-5 rounded-3xl border border-border bg-gradient-to-br from-amber-500/5 to-transparent p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-4xl font-black text-primary">{formatYER(price)}</span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">{formatYER(product.price)}</span>
                    <span className="rounded-full bg-[#F97316]/10 px-3 py-1 text-xs font-bold text-[#F97316] ring-1 ring-[#F97316]/30">
                      وفّر {formatYER(savings)}
                    </span>
                  </>
                )}
              </div>
              {/* مؤشر ندرة المخزون */}
              {lowStock && (
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#F97316]">
                    <Flame className="h-3.5 w-3.5" /> {t("low_stock").replace("{n}", String(product.stock))} 
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stockPct}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full rounded-full bg-gradient-to-l from-[#F97316] to-amber-400"
                    />
                  </div>
                </div>
              )}
              {product.stock > 10 && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <Package className="h-3.5 w-3.5" /> {t("in_stock_n").replace("{n}", String(product.stock))}
                </p>
              )}
            </div>

            <p className="mt-5 leading-relaxed text-muted-foreground">{product.description}</p>

            {/* الكمية + الأزرار */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-border bg-card">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-secondary" aria-label="أقل">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-display text-lg font-bold">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-secondary" aria-label="أكثر">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                variant="hero"
                size="lg"
                className="h-12 flex-1 rounded-full text-base font-bold shadow-lg shadow-orange-500/20"
                onClick={() => addToCart(product.id, qty)}
                disabled={product.stock <= 0}
              >
                <ShoppingCart className="ms-2 h-5 w-5" /> {t("add_to_cart")}
              </Button>
              <button
                onClick={() => toggle(product.id)}
                aria-label="مفضلة"
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all active:scale-90 ${
                  fav ? "border-rose-300 bg-rose-50 text-rose-500 dark:bg-rose-500/10" : "border-border bg-card text-muted-foreground hover:border-rose-300 hover:text-rose-500"
                }`}
              >
                <Heart className={`h-5 w-5 transition ${fav ? "fill-rose-500" : ""}`} />
              </button>
              <button
                onClick={shareProduct}
                aria-label="مشاركة"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-amber-400 hover:text-amber-600 active:scale-90"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
            {/* شراء فوري */}
            <Button
              variant="outline"
              size="lg"
              className="mt-3 h-12 w-full rounded-full border-amber-400/50 font-bold text-amber-700 hover:bg-amber-500 hover:text-slate-950 dark:text-amber-300"
              onClick={buyNow}
              disabled={product.stock <= 0}
            >
              <Zap className="ms-1 h-4 w-4" /> {t("buy_now")}
            </Button>

            {/* شريط الثقة */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                { icon: Truck, label: t("fast_delivery") },
                { icon: Shield, label: t("quality_warranty") },
                { icon: RotateCcw, label: t("free_returns") },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card p-3 text-center transition hover:border-amber-400/40">
                  <b.icon className="h-5 w-5 text-amber-500" />
                  <span className="text-[11px] font-bold text-foreground/80">{b.label}</span>
                </div>
              ))}
            </div>

            {/* تفاصيل المنتج */}
            {(() => {
              const variants = Array.isArray(product.variants) ? product.variants : [];
              const colors = variants.find((v: any) => /color|لون/i.test(v?.name ?? ""))?.options ?? product.specs?.colors;
              const sizes = variants.find((v: any) => /size|مقاس|قياس/i.test(v?.name ?? ""))?.options ?? product.specs?.sizes;
              const rows: { label: string; value: any }[] = [
                { label: t("brand"), value: product.brand },
                { label: t("size"), value: product.size },
                { label: t("weight"), value: product.weight },
                { label: t("dimensions"), value: product.dimensions },
                { label: t("material"), value: product.material },
                { label: t("usage"), value: product.usage },
                { label: t("condition"), value: product.condition === "new" ? t("cond_new") : product.condition === "used" ? t("cond_used") : product.condition },
                { label: t("warranty"), value: product.warranty },
                { label: t("type"), value: product.product_type },
                { label: t("sku"), value: product.sku },
                { label: t("category"), value: product.specs?.category },
                { label: t("country"), value: product.specs?.country || product.specs?.origin },
                { label: t("manufacturer"), value: product.specs?.manufacturer },
                { label: t("model"), value: product.specs?.model },
              ].filter((r) => r.value !== undefined && r.value !== null && r.value !== "");
              const extra = Object.entries(product.specs ?? {}).filter(
                ([k]) => !["colors", "sizes", "country", "origin", "manufacturer", "model", "category"].includes(k)
              );
              if (rows.length === 0 && !colors && !sizes && extra.length === 0) return null;
              return (
                <div className="mt-6 rounded-3xl border border-border bg-card p-5">
                  <h3 className="mb-4 flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                    <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
                    SPECIFICATIONS — التفاصيل
                  </h3>
                  {colors && Array.isArray(colors) && colors.length > 0 && (
                    <div className="mb-4">
                      <div className="mb-2 text-xs text-muted-foreground">{t("available_colors")}</div>
                      <div className="flex flex-wrap gap-2">
                        {colors.map((c: string, i: number) => (
                          <span key={i} className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs">
                            <span className="h-3 w-3 rounded-full border border-border" style={{ background: c }} />
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {sizes && Array.isArray(sizes) && sizes.length > 0 && (
                    <div className="mb-4">
                      <div className="mb-2 text-xs text-muted-foreground">{t("sizes")}</div>
                      <div className="flex flex-wrap gap-2">
                        {sizes.map((s: string, i: number) => (
                          <span key={i} className="rounded-lg border border-border bg-secondary/40 px-3 py-1 text-xs font-bold">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                    {rows.map((r) => (
                      <div key={r.label} className="flex justify-between border-b border-border/40 pb-1.5">
                        <dt className="text-muted-foreground">{r.label}</dt>
                        <dd className="font-bold">{String(r.value)}</dd>
                      </div>
                    ))}
                    {extra.map(([k, v]) => (
                      <div key={k} className="flex justify-between border-b border-border/40 pb-1.5">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-bold">{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })()}
          </motion.div>
        </div>

        {/* ═══ التقييمات ═══ */}
        <section className="mb-14">
          <div className="mb-6">
            <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
              REVIEWS
            </div>
            <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">{t("reviews_buyers")}</h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
            {/* ملخص */}
            <div className="space-y-4">
              {reviewStats ? (
                <div className="h-fit rounded-3xl border border-border bg-card p-6 text-center">
                  <div className="font-display text-5xl font-black">{reviewStats.avg.toFixed(1)}</div>
                  <div className="mt-2 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < Math.round(reviewStats.avg) ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{reviewStats.total} تقييم</p>
                  <div className="mt-4 space-y-1.5">
                    {reviewStats.dist.map((n, i) => (
                      <div key={i} className="flex items-center gap-2 text-[11px]">
                        <span className="w-6 shrink-0 text-muted-foreground">{5 - i}★</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-gradient-to-l from-amber-400 to-yellow-600" style={{ width: `${reviewStats.total ? (n / reviewStats.total) * 100 : 0}%` }} />
                        </div>
                        <span className="w-6 shrink-0 text-muted-foreground">{n}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  {t("be_first_review")}
                </div>
              )}

              {/* نموذج التقييم */}
              {user && (
                <div className="rounded-3xl border border-border bg-card p-5">
                  <div className="mb-2 text-sm font-bold">{t("rate_product")}</div>
                  <div className="mb-3 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => setNewRating(n)} className="transition active:scale-90">
                        <Star className={`h-7 w-7 ${n <= newRating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder={t("share_experience")}
                    rows={3}
                    className="mb-3 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none transition focus:border-amber-400/60"
                  />
                  <Button variant="hero" className="w-full rounded-full font-bold" onClick={submitReview}>{t("send_review")}</Button>
                </div>
              )}
            </div>

            {/* القائمة */}
            <div className="space-y-3">
              {reviews.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="rounded-2xl border border-border bg-card p-4 transition hover:border-amber-400/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                      ))}
                    </div>
                    {r.created_at && <span className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString("ar")}</span>}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ عروض مشابهة ═══ */}
        {related.length > 0 && (
          <section>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
                  <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
                  YOU MAY ALSO LIKE
                </div>
                <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">{t("similar_deals")}</h2>
              </div>
              {category && (
                <Link to={`/category/${category.slug ?? category.id}`} className="group flex items-center gap-1 text-xs font-bold text-amber-600 hover:underline">
                  {t("all_category")} <ChevronLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
              {related.slice(0, 5).map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ═══ لايت بوكس ═══ */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(false)}
          >
            <button className="absolute end-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20" aria-label="إغلاق">
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={product.images?.[activeImg] ?? "/placeholder.svg"}
              alt={product.name}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetail;
