import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star, MapPin, Phone, BadgeCheck, Tag, Megaphone, Gift, MessageSquare, Flag,
  MessageCircle, Mail, Send, Heart, Package, Clock, Search, ArrowUpDown,
  Share2, ShoppingBag, Sparkles, Copy,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/hooks/useI18n";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/shop/ProductCard";
import { toast } from "sonner";
import { formatYER } from "@/lib/format";

const pct = (p: any) =>
  p.discount_price && Number(p.discount_price) < Number(p.price)
    ? Math.round((1 - Number(p.discount_price) / Number(p.price)) * 100)
    : 0;

const SORTS = [
  { value: "featured", label: "المميز أولاً" },
  { value: "discount", label: "الأكبر خصماً" },
  { value: "rating", label: "الأعلى تقييماً" },
  { value: "price_asc", label: "الأقل سعراً" },
  { value: "price_desc", label: "الأعلى سعراً" },
];

const StoreDetail = () => {
  const { t } = useI18n();
  const { id } = useParams();
  const { user } = useAuth();
  const [store, setStore] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [anns, setAnns] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState("browse");

  // بحث وفرز داخل المتجر
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const [dealsOnly, setDealsOnly] = useState(false);

  // forms
  const [contact, setContact] = useState({ name: "", email: "", phone: "", message: "" });
  const [ticket, setTicket] = useState({ subject: "", message: "", priority: "normal" });
  const [report, setReport] = useState({ reason: "", details: "" });

  const refresh = async () => {
    if (!id) return;
    // حلّ المتجر أولاً — الرابط قد يكون slug أو UUID
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const { data: st } = await supabase
      .from("stores")
      .select("*")
      .or(isUuid ? `id.eq.${id},slug.eq.${id}` : `slug.eq.${id}`)
      .maybeSingle();
    if (!st) {
      setStore(null);
      setProducts([]);
      return;
    }
    const sid = st.id;
    const [{ data: stg }, { data: prods }, { data: pr }, { data: an }, { data: rw }, { data: rv }, { count }] = await Promise.all([
      supabase.from("store_settings").select("*").eq("store_id", sid).maybeSingle(),
      supabase.from("products").select("*").eq("store_id", sid).eq("is_active", true).order("is_featured", { ascending: false }),
      supabase.from("store_promotions").select("*").eq("store_id", sid).eq("is_active", true).order("created_at", { ascending: false }),
      supabase.from("store_announcements").select("*").eq("store_id", sid).eq("is_active", true).order("priority", { ascending: false }),
      supabase.from("store_rewards").select("*").eq("store_id", sid).eq("is_active", true),
      supabase.from("reviews").select("*, products!inner(name, store_id)").eq("products.store_id", sid).order("created_at", { ascending: false }).limit(20),
      supabase.from("store_followers").select("*", { count: "exact", head: true }).eq("store_id", sid),
    ]);
    setStore(st);
    setSettings(stg);
    setProducts(prods ?? []);
    setPromos(pr ?? []);
    setAnns(an ?? []);
    setRewards(rw ?? []);
    setReviews(rv ?? []);
    setFollowers(count ?? 0);
    if (user) {
      const { data: f } = await supabase.from("store_followers").select("id").eq("store_id", id).eq("user_id", user.id).maybeSingle();
      setFollowing(!!f);
    }
  };

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [id, user]);

  const toggleFollow = async () => {
    if (!user) { toast.error("سجل دخول أولاً"); return; }
    if (following) {
      await supabase.from("store_followers").delete().eq("store_id", store.id).eq("user_id", user.id);
      setFollowing(false); setFollowers((f) => f - 1);
    } else {
      await supabase.from("store_followers").insert({ store_id: store.id, user_id: user.id });
      setFollowing(true); setFollowers((f) => f + 1);
      toast.success("تم متابعة المتجر ❤️");
    }
  };

  const shareStore = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: store?.name, url });
      else { await navigator.clipboard.writeText(url); toast.success("تم نسخ رابط المتجر ✨"); }
    } catch { /* أُلغيت المشاركة */ }
  };

  const sendContact = async () => {
    if (!contact.name || !contact.message) { toast.error("الاسم والرسالة مطلوبان"); return; }
    const { error } = await supabase.from("store_contact_messages").insert({
      store_id: store.id, sender_id: user?.id ?? null,
      name: contact.name, email: contact.email || null, phone: contact.phone || null, message: contact.message,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("تم إرسال رسالتك ✨");
    setContact({ name: "", email: "", phone: "", message: "" });
  };

  const sendTicket = async () => {
    if (!user) { toast.error("سجل دخول أولاً"); return; }
    if (!ticket.subject || !ticket.message) { toast.error("املأ كل الحقول"); return; }
    const { error } = await supabase.from("store_support_tickets").insert({
      store_id: store.id, user_id: user.id, subject: ticket.subject, message: ticket.message, priority: ticket.priority,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("تم إرسال طلب الدعم 🎫");
    setTicket({ subject: "", message: "", priority: "normal" });
  };

  const sendReport = async () => {
    if (!user) { toast.error("سجل دخول أولاً"); return; }
    if (!report.reason) { toast.error("سبب البلاغ مطلوب"); return; }
    const { error } = await supabase.from("store_reports").insert({
      store_id: store.id, reporter_id: user.id, reason: report.reason, details: report.details || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("تم إرسال البلاغ 🚨");
    setReport({ reason: "", details: "" });
  };

  // فلترة وفرز العروض داخل المتجر
  const filteredProducts = useMemo(() => {
    let list = products;
    const term = q.trim();
    if (term) list = list.filter((p) => p.name.includes(term) || (p.description ?? "").includes(term));
    if (dealsOnly) list = list.filter((p) => pct(p) > 0);
    const sorted = [...list];
    if (sort === "discount") sorted.sort((a, b) => pct(b) - pct(a));
    else if (sort === "rating") sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    else if (sort === "price_asc") sorted.sort((a, b) => Number(a.discount_price ?? a.price) - Number(b.discount_price ?? b.price));
    else if (sort === "price_desc") sorted.sort((a, b) => Number(b.discount_price ?? b.price) - Number(a.discount_price ?? a.price));
    return sorted;
  }, [products, q, sort, dealsOnly]);

  // ملخص التقييمات — متوسط وتوزيع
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

  const dealsCount = useMemo(() => products.filter((p) => pct(p) > 0).length, [products]);

  if (!store) return (<div className="min-h-screen bg-background"><Navbar /><div className="container py-20 text-center text-muted-foreground">جاري التحميل... أو أن المتجر غير متاح أو بانتظار اعتماد المسؤول.</div></div>);
  if (store.suspended || (store.approval_status && store.approval_status !== "approved" && store.owner_id !== user?.id)) {
    return (<div className="min-h-screen bg-background"><Navbar /><div className="container py-20 text-center"><h2 className="text-xl font-bold mb-2">⚠️ المتجر غير متاح</h2><p className="text-sm text-muted-foreground">هذا المتجر بانتظار اعتماد المسؤول أو تم تعليقه.</p></div></div>);
  }

  const TABS = [
    { value: "browse", label: t("browse_tab"), icon: Sparkles },
    { value: "products", label: t("products_tab"), icon: ShoppingBag, count: products.length },
    { value: "promos", label: t("promos_tab"), icon: Tag, count: promos.length },
    { value: "rewards", label: t("coupons_label"), icon: Gift, count: rewards.length },
    { value: "reviews", label: t("reviews_tab"), icon: Star, count: reviews.length },
    { value: "contact", label: t("contact_tab"), icon: MessageCircle },
    { value: "support", label: t("support_tab"), icon: MessageSquare },
    { value: "report", label: t("report_tab"), icon: Flag },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      {/* ═══ ترويسة غامرة — الغلاف خلفية كاملة ═══ */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-24 pt-28">
        <div className="absolute inset-0" aria-hidden>
          {store.cover_url && <img src={store.cover_url} alt="" className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-[hsl(209_63%_10%)] opacity-60" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, hsl(209 63% 10% / 0.35) 0%, hsl(209 63% 10% / 0.2) 45%, hsl(209 63% 10% / 0.9) 100%)" }} />
        </div>
        {/* علامة مائية — أول حرف من اسم المتجر */}
        <div aria-hidden className="pointer-events-none absolute -bottom-8 left-4 select-none font-display text-[16rem] font-black leading-none text-transparent opacity-[0.06]"
          style={{ WebkitTextStroke: "1.5px rgb(222 202 150 / 0.9)" }}>
          {(store.name ?? "C")[0]}
        </div>

        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-amber-300/90">
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
              VERIFIED STOREFRONT
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-4xl font-black text-white md:text-6xl">{store.name}</h1>
              {store.is_verified && (
                <span className="flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-300 ring-1 ring-amber-300/40 backdrop-blur">
                  <BadgeCheck className="h-4 w-4" /> {t("verified_badge")}
                </span>
              )}
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">{store.description}</p>

            {/* إحصائيات حية */}
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-white/75 md:gap-7 md:text-sm">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                <b className="font-display text-lg text-white">{Number(store.rating).toFixed(1)}</b> {t("sort_rating")}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <ShoppingBag className="h-4 w-4 text-amber-300" />
                <b className="font-display text-lg text-white">{products.length}</b> {t("stat_deals")}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <Tag className="h-4 w-4 text-[#FB923C]" />
                <b className="font-display text-lg text-[#FB923C]">{dealsCount}</b> {t("stat_discounts")}
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-rose-400" />
                <b className="font-display text-lg text-white">{followers}</b> {t("followers_label")}
              </span>
              {store.city && (
                <>
                  <span className="h-4 w-px bg-white/15" />
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-amber-300" /> {store.city}
                  </span>
                </>
              )}
            </div>
          </motion.div>
        </div>
        <div className="glow-line-gold absolute inset-x-0 bottom-0 opacity-70" />
      </section>

      {/* ═══ بطاقة هوية المتجر — تتداخل مع الترويسة ═══ */}
      <div className="container relative z-10 -mt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex flex-col items-start gap-4 rounded-3xl border border-border bg-card p-5 shadow-2xl shadow-primary/10 md:flex-row md:items-center md:gap-6 md:p-6"
        >
          <div className="-mt-14 h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-card bg-card shadow-xl md:-mt-16 md:h-28 md:w-28">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/25 to-amber-600/10 font-display text-3xl font-black text-amber-500">
                {(store.name ?? "C")[0]}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground md:text-sm">
              {store.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-amber-500" /> <span dir="ltr">{store.phone}</span></span>}
              <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5 text-amber-500" /> {store.total_sales ?? 0} عملية بيع</span>
              {settings?.location_address && <span className="flex items-center gap-1 truncate"><MapPin className="h-3.5 w-3.5 text-amber-500" /> {settings.location_address}</span>}
            </div>
          </div>
          <div className="flex w-full shrink-0 gap-2 md:w-auto">
            <Button
              variant={following ? "outline" : "hero"}
              className="flex-1 rounded-full font-bold md:flex-none md:px-8"
              onClick={toggleFollow}
            >
              <Heart className={`ms-1 h-4 w-4 ${following ? "fill-rose-500 text-rose-500" : ""}`} />
              {following ? t("following_btn") : t("follow")}
            </Button>
            <Button variant="outline" size="icon" className="rounded-full" onClick={shareStore} aria-label="مشاركة المتجر">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        {/* شريط الإعلانات الذهبي */}
        {anns.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 flex items-center gap-3 overflow-x-auto rounded-2xl border border-amber-400/30 bg-gradient-to-l from-amber-500/10 to-transparent px-4 py-3 no-scrollbar"
          >
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-500 to-yellow-600 px-3 py-1 text-[11px] font-bold text-slate-950">
              <Megaphone className="h-3 w-3" /> إعلانات المتجر
            </span>
            {anns.map((a) => (
              <span key={a.id} className="whitespace-nowrap text-xs text-foreground/90"><b className="text-amber-600">{a.title}:</b> {a.content}</span>
            ))}
          </motion.div>
        )}
      </div>

      {/* ═══ شريط التبويبات اللاصق ═══ */}
      <div className="sticky top-14 z-30 mt-6 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="container">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto border-0 bg-transparent p-0 py-2 no-scrollbar">
              {TABS.map((t) => (
                <TabsTrigger
                  key={t.value}
                  value={t.value}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-transparent px-4 py-2 text-xs font-bold text-muted-foreground transition-all data-[state=active]:border-amber-400/50 data-[state=active]:bg-gradient-to-l data-[state=active]:from-amber-500/15 data-[state=active]:to-amber-500/5 data-[state=active]:text-amber-700 dark:data-[state=active]:text-amber-300"
                >
                  <t.icon className="h-3.5 w-3.5" />
                  {t.label}
                  {t.count !== undefined && t.count > 0 && (
                    <span className="rounded-full bg-amber-500/20 px-1.5 text-[10px] font-black text-amber-700 dark:text-amber-300">{t.count}</span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <main className="container mt-8">
        <Tabs value={tab} onValueChange={setTab}>
          {/* BROWSE */}
          <TabsContent value="browse">
            {promos.length > 0 && (
              <div className="mb-10">
                <SectionLabel label="LATEST PROMOS" title={t("latest_promos")} />
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {promos.slice(0, 3).map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.07 }}
                      className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-xl"
                    >
                      {p.image_url && (
                        <div className="relative h-36 overflow-hidden">
                          <img src={p.image_url} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          <span className="absolute end-3 top-3 rounded-full bg-gradient-to-l from-[#F97316] to-[#EA580C] px-2.5 py-1 text-xs font-black text-white shadow-lg">-{p.discount_pct}%</span>
                        </div>
                      )}
                      <div className="p-4">
                        <div className="font-bold">{p.title}</div>
                        {p.ends_at && <div className="mt-1 flex items-center gap-1 text-[11px] text-[#F97316]"><Clock className="h-3 w-3" /> ينتهي {new Date(p.ends_at).toLocaleDateString("ar")}</div>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            <SectionLabel label="FEATURED" title={t("featured_deals")} />
            <ProductGrid items={products.slice(0, 8)} empty="لا توجد عروض بعد" />
            {products.length > 8 && (
              <div className="mt-6 text-center">
                <Button variant="outline" className="rounded-full px-8" onClick={() => setTab("products")}>
                  عرض الكل — {products.length} عرضاً
                </Button>
              </div>
            )}
          </TabsContent>

          {/* PRODUCTS — بحث وفرز وفلترة */}
          <TabsContent value="products">
            {/* شريط البحث داخل المتجر */}
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={`ابحث داخل ${store.name}...`}
                  className="w-full rounded-full border border-border bg-card py-2.5 pe-4 ps-10 text-sm outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20"
                />
              </div>
              <button
                onClick={() => setDealsOnly((v) => !v)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-all ${
                  dealsOnly
                    ? "bg-gradient-to-l from-[#F97316] to-[#EA580C] text-white shadow-lg shadow-orange-500/25"
                    : "border border-border bg-card text-muted-foreground hover:border-[#F97316]/50"
                }`}
              >
                <Tag className="h-3.5 w-3.5" /> الخصومات
              </button>
              <div className="relative shrink-0">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none rounded-full border border-border bg-card py-2.5 pe-8 ps-4 text-xs font-bold outline-none transition hover:border-amber-400/50"
                >
                  {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ArrowUpDown className="pointer-events-none absolute end-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
            <ProductGrid items={filteredProducts} empty={q || dealsOnly ? "لا توجد نتائج مطابقة — جرّب توسيع البحث" : "لا توجد عروض بعد"} />
          </TabsContent>

          {/* PROMOTIONS */}
          <TabsContent value="promos">
            {promos.length === 0 ? <EmptyState icon={Tag} text="لا تخفيضات حالياً" /> : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {promos.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 3) * 0.07 }}
                    className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-xl"
                  >
                    {p.image_url && (
                      <div className="relative h-44 overflow-hidden">
                        <img src={p.image_url} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <span className="absolute end-3 top-3 rounded-full bg-gradient-to-l from-[#F97316] to-[#EA580C] px-3 py-1.5 text-sm font-black text-white shadow-lg">-{p.discount_pct}%</span>
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-bold">{p.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.description}</p>
                      {p.ends_at && <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-[#F97316]"><Clock className="h-3 w-3" /> ينتهي {new Date(p.ends_at).toLocaleDateString("ar")}</div>}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* REWARDS — كوبونات بتصميم تذاكر */}
          <TabsContent value="rewards">
            {rewards.length === 0 ? <EmptyState icon={Gift} text="لا كوبونات متاحة حالياً" /> : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {rewards.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 3) * 0.07 }}
                    className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/10 via-card to-card p-5"
                  >
                    {/* perforation تذكرة */}
                    <div className="absolute inset-y-0 start-0 w-1 bg-gradient-to-b from-amber-400 to-yellow-600" />
                    <div className="text-center">
                      <div className="font-mono text-2xl font-black tracking-widest text-amber-600 dark:text-amber-300">{r.code}</div>
                      <div className="mt-1 text-sm font-bold">
                        {r.reward_type === "percent" ? `خصم ${r.value}%` : r.reward_type === "fixed" ? `خصم ${formatYER(r.value)}` : "🎁 هدية مع طلبك"}
                      </div>
                      {r.description && <p className="mt-2 text-xs text-muted-foreground">{r.description}</p>}
                      {r.min_order > 0 && <p className="mt-1 text-[11px] text-muted-foreground">للطلبات فوق {formatYER(r.min_order)}</p>}
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-4 w-full rounded-full border-amber-400/40 font-bold hover:bg-amber-500 hover:text-slate-950"
                        onClick={() => { navigator.clipboard.writeText(r.code); toast.success("تم نسخ الكود ✨"); }}
                      >
                        <Copy className="ms-1 h-3.5 w-3.5" /> نسخ الكود
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* REVIEWS — ملخص + التوزيع */}
          <TabsContent value="reviews">
            {reviews.length === 0 ? <EmptyState icon={Star} text="لا تقييمات بعد — كن أول من يقيّم" /> : (
              <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                {/* ملخص التقييم */}
                {reviewStats && (
                  <div className="h-fit rounded-3xl border border-border bg-card p-6 text-center">
                    <div className="font-display text-5xl font-black text-foreground">{reviewStats.avg.toFixed(1)}</div>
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
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-amber-400 to-yellow-600 transition-all duration-700"
                              style={{ width: `${reviewStats.total ? (n / reviewStats.total) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="w-6 shrink-0 text-muted-foreground">{n}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* قائمة التقييمات */}
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-border bg-card p-4 transition hover:border-amber-400/30">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-600">{r.products?.name}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* CONTACT */}
          <TabsContent value="contact">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3 rounded-3xl border border-border bg-card p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><MessageCircle className="h-5 w-5 text-amber-500" /> أرسل رسالة للمتجر</h3>
                <div><Label>الاسم *</Label><Input className="mt-1 rounded-xl" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label>البريد</Label><Input className="mt-1 rounded-xl" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
                  <div><Label>الهاتف</Label><Input className="mt-1 rounded-xl" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
                </div>
                <div><Label>الرسالة *</Label><Textarea className="mt-1 rounded-xl" rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} /></div>
                <Button variant="hero" onClick={sendContact} className="w-full rounded-full font-bold"><Send className="ms-1 h-4 w-4" /> إرسال</Button>
              </div>
              <div className="space-y-3 rounded-3xl border border-border bg-card p-6">
                <h3 className="font-display text-lg font-bold">قنوات التواصل</h3>
                {settings?.whatsapp && <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-border p-3 transition hover:border-[#25D366]/50 hover:bg-[#25D366]/5"><Phone className="h-4 w-4 text-[#25D366]" /> <span dir="ltr">{settings.whatsapp}</span></a>}
                {settings?.email && <a href={`mailto:${settings.email}`} className="flex items-center gap-3 rounded-2xl border border-border p-3 transition hover:border-amber-400/50"><Mail className="h-4 w-4 text-amber-500" /> {settings.email}</a>}
                {settings?.telegram && <a href={`https://t.me/${settings.telegram.replace("@", "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-border p-3 transition hover:border-sky-400/50"><Send className="h-4 w-4 text-sky-500" /> {settings.telegram}</a>}
                {settings?.location_address && <div className="flex items-start gap-3 rounded-2xl border border-border p-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /> <span className="text-sm">{settings.location_address}</span></div>}
                {settings?.shipping_policy && <div className="rounded-2xl bg-muted/50 p-3 text-xs leading-relaxed"><b className="text-amber-600">سياسة الشحن:</b> {settings.shipping_policy}</div>}
                {settings?.return_policy && <div className="rounded-2xl bg-muted/50 p-3 text-xs leading-relaxed"><b className="text-amber-600">سياسة الإرجاع:</b> {settings.return_policy}</div>}
                {!settings?.whatsapp && !settings?.email && !settings?.telegram && !settings?.location_address && (
                  <p className="text-sm text-muted-foreground">لم يضف المتجر قنوات تواصل بعد — استخدم نموذج الرسالة.</p>
                )}
              </div>
            </div>
          </TabsContent>

          {/* SUPPORT */}
          <TabsContent value="support">
            <div className="mx-auto max-w-2xl space-y-3 rounded-3xl border border-border bg-card p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold"><MessageSquare className="h-5 w-5 text-amber-500" /> طلب دعم من المتجر</h3>
              <div><Label>الموضوع *</Label><Input className="mt-1 rounded-xl" value={ticket.subject} onChange={(e) => setTicket({ ...ticket, subject: e.target.value })} /></div>
              <div>
                <Label>الأولوية</Label>
                <Select value={ticket.priority} onValueChange={(v) => setTicket({ ...ticket, priority: v })}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="normal">عادية</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="urgent">عاجلة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>الرسالة *</Label><Textarea className="mt-1 rounded-xl" rows={4} value={ticket.message} onChange={(e) => setTicket({ ...ticket, message: e.target.value })} /></div>
              <Button variant="hero" onClick={sendTicket} className="w-full rounded-full font-bold"><Send className="ms-1 h-4 w-4" /> إرسال التذكرة</Button>
            </div>
          </TabsContent>

          {/* REPORT */}
          <TabsContent value="report">
            <div className="mx-auto max-w-2xl space-y-3 rounded-3xl border border-border bg-card p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Flag className="h-5 w-5 text-destructive" /> الإبلاغ عن مشكلة</h3>
              <div>
                <Label>سبب البلاغ *</Label>
                <Select value={report.reason} onValueChange={(v) => setReport({ ...report, reason: v })}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="اختر السبب" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="منتج مزيف">منتج مزيف</SelectItem>
                    <SelectItem value="خداع في السعر">خداع في السعر</SelectItem>
                    <SelectItem value="منتج محظور">منتج محظور</SelectItem>
                    <SelectItem value="سلوك غير لائق">سلوك غير لائق</SelectItem>
                    <SelectItem value="أخرى">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>تفاصيل</Label><Textarea className="mt-1 rounded-xl" rows={4} value={report.details} onChange={(e) => setReport({ ...report, details: e.target.value })} /></div>
              <Button variant="destructive" onClick={sendReport} className="w-full rounded-full font-bold"><Flag className="ms-1 h-4 w-4" /> إرسال البلاغ</Button>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// تسمية قسم تحريرية
const SectionLabel = ({ label, title }: { label: string; title: string }) => (
  <div className="mb-5">
    <div className="flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] text-amber-600 dark:text-amber-400">
      <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500/70" />
      {label}
    </div>
    <h2 className="mt-1 font-display text-2xl font-black text-foreground md:text-3xl">{title}</h2>
  </div>
);

const ProductGrid = ({ items, empty }: { items: any[]; empty: string }) =>
  items.length === 0 ? (
    <EmptyState icon={Package} text={empty} />
  ) : (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p, i) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, delay: (i % 5) * 0.05 }}
        >
          <ProductCard product={p} />
        </motion.div>
      ))}
    </div>
  );

const EmptyState = ({ icon: Icon, text }: { icon: any; text: string }) => (
  <div className="rounded-3xl border border-dashed border-border p-14 text-center">
    <Icon className="mx-auto h-10 w-10 text-muted-foreground/50" />
    <p className="mt-3 text-sm text-muted-foreground">{text}</p>
  </div>
);

export default StoreDetail;
