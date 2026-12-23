import { useEffect, useState } from "react";
import { Search, Store as StoreIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import StoreCard, { MallStore } from "@/components/landing/StoreCard";
import { useSiteContent, DEFAULT_PAGE_TEXTS, type PageTextsContent } from "@/hooks/useSiteContent";

const Stores = () => {
  const pageTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const customTitle = pageTexts["/stores"]?.title?.trim();
  const customSubtitle = pageTexts["/stores"]?.subtitle?.trim();
  const [stores, setStores] = useState<MallStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    document.title = "دليل المتاجر | مول CIAR";
    supabase
      .from("stores")
      .select("id,name,slug,logo_url,cover_url,city,rating,total_sales,is_verified,is_featured,theme_color")
      .eq("is_active", true)
      .eq("approval_status", "approved")
      .eq("suspended", false)
      .order("is_featured", { ascending: false })
      .order("rating", { ascending: false })
      .limit(200)
      .then(({ data }) => {
        setStores(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = stores.filter((s) => !q || s.name?.includes(q) || s.city?.includes(q));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Navy-gold page header — CIAR VIP style */}
      <section className="relative overflow-hidden bg-[hsl(209_63%_10%)] pb-14 pt-28">
        <div className="dot-pattern absolute inset-0 opacity-40" />
        <div className="mesh-gradient-gold absolute inset-0" />
        <div className="container relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-200">
            <StoreIcon className="h-3.5 w-3.5" /> دليل المتاجر
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-white md:text-5xl">
            {customTitle || (<>جميع متاجر <span className="text-gradient-gold">المول</span></>)}
          </h1>
          <p className="mt-3 text-sm text-slate-400">{customSubtitle || `${stores.length} متجر موثّق ومعتمد داخل مول CIAR`}</p>

          <div className="relative mt-6 w-full max-w-md">
            <Search className="absolute top-1/2 -translate-y-1/2 start-4 h-4 w-4 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث باسم المتجر أو المدينة..."
              className="h-11 rounded-xl border-white/15 bg-white/10 ps-11 text-white placeholder:text-slate-400 focus-visible:ring-amber-400/50"
            />
          </div>
        </div>
      </section>
      <div className="glow-line-gold" />

      <main className="container py-10">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-secondary/50" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-sm text-muted-foreground">لا توجد متاجر مطابقة لبحثك</div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {filtered.map((s, i) => (
              <StoreCard key={s.id} store={s} index={i} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Stores;
