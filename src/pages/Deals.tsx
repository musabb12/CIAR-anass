import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import ProductCard from "@/components/shop/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, MapPin } from "lucide-react";
import { useCountry } from "@/hooks/useCountry";
import { matchesCountry } from "@/lib/countries";

const Deals = () => {
  const [all, setAll] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { country } = useCountry();

  useEffect(() => {
    supabase.from("products").select("*").gt("discount_price", 0).limit(60)
      .then(({ data }) => { setAll(data ?? []); setLoading(false); });
  }, []);

  // العروض العامة تظهر للجميع + عروض الدولة المحددة تظهر لأهلها
  const products = useMemo(
    () => all.filter((p) => matchesCountry(p.tags, country.code)),
    [all, country.code]
  );

  return (
    <div>
      <PageHeader badge="MEGA DEALS" title="العروض الحصرية" subtitle="خصومات نارية وعروض محدودة من شركاء مول CIAR — لا تفوّتها">
        <div className="mt-4 inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm">
            <Flame className="h-4 w-4 text-accent animate-pulse" />
            <span className="text-muted-foreground">عروض جديدة كل يوم</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200">
            <MapPin className="h-4 w-4" />
            {country.flag} {country.nameAr}
          </span>
        </div>
      </PageHeader>
      <div className="container py-10">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-72" />)}
          </div>
        ) : products.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">لا توجد عروض في {country.nameAr} حالياً — تابعنا قريباً</div>
        )}
      </div>
    </div>
  );
};
export default Deals;
