import { useEffect, useState } from "react";
import { Search, Store as StoreIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/layout/Navbar";
import StoreCard, { MallStore } from "@/components/landing/StoreCard";

const Stores = () => {
  const [stores, setStores] = useState<MallStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    document.title = "دليل المتاجر | مول CIAR";
    supabase
      .from("stores")
      .select("id,name,slug,logo_url,cover_url,city,rating,total_sales,is_verified,theme_color")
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
      <main className="container py-8 pt-20">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black md:text-3xl">
              <StoreIcon className="h-7 w-7 text-emerald-500" /> دليل متاجر المول
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{stores.length} متجر موثّق داخل مول CIAR</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم المتجر أو المدينة..." className="ps-10" />
          </div>
        </div>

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
    </div>
  );
};

export default Stores;
