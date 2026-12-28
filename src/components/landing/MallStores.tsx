import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "@/components/landing/SectionHeader";
import { useI18n } from "@/hooks/useI18n";
import StoreCard, { MallStore } from "@/components/landing/StoreCard";
import { Store as StoreIcon } from "lucide-react";

const MallStores = () => {
  const { t } = useI18n();
  const [stores, setStores] = useState<MallStore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("stores")
      .select("id,name,slug,logo_url,cover_url,city,rating,total_sales,is_verified,is_featured,theme_color")
      .eq("is_active", true)
      .eq("approval_status", "approved")
      .eq("suspended", false)
      .order("is_featured", { ascending: false })
      .order("rating", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        setStores(data ?? []);
        setLoading(false);
      });
  }, []);

  if (!loading && stores.length === 0) return null;

  return (
    <section className="relative py-12 md:py-16">
      <div className="mesh-gradient-gold pointer-events-none absolute inset-0" />
      <div className="container relative">
        <SectionHeader
          title={t("sec_mall_stores")}
          subtitle="تسوّق من متاجر موثّقة ومعتمدة داخل المول"
          linkTo="/stores"
          linkLabel="جميع المتاجر"
        />

        {/* Marquee strip of store names — subtle continuous scroll */}
        {stores.length > 4 && (
          <div dir="ltr" className="relative mb-8 overflow-hidden rounded-2xl border border-primary/15 bg-secondary/30 py-3 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
            <div className="animate-marquee flex w-max items-center gap-8 pe-8">
              {[...stores, ...stores].map((s, i) => (
                <span key={`${s.id}-${i}`} className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-muted-foreground">
                  <StoreIcon className="h-3.5 w-3.5 text-amber-500" />
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-secondary/50" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {stores.slice(0, 10).map((s, i) => (
              <StoreCard key={s.id} store={s} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MallStores;
