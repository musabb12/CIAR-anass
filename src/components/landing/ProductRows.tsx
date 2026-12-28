import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "@/components/landing/SectionHeader";
import ProductCard from "@/components/shop/ProductCard";
import { useCountry } from "@/hooks/useCountry";
import { useI18n } from "@/hooks/useI18n";
import { matchesCountry } from "@/lib/countries";

const useProducts = (mode: "deals" | "best", countryCode: string) => {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    let q = supabase.from("products").select("*").eq("is_active", true);
    if (mode === "deals") {
      q = q.not("discount_price", "is", null).order("discount_price", { ascending: true });
    } else {
      q = q.order("sales_count", { ascending: false }).order("rating", { ascending: false });
    }
    q.limit(mode === "deals" ? 40 : 16).then(({ data }) => {
      const rows = data ?? [];
      setItems(rows.filter((p) => matchesCountry(p.tags, countryCode)).slice(0, 16));
    });
  }, [mode, countryCode]);
  return items;
};

const Row = ({ products }: { products: any[] }) => (
  <div className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin]">
    <div className="flex w-max snap-x snap-mandatory gap-4">
      {products.map((p) => (
        <div key={p.id} className="w-44 shrink-0 snap-start sm:w-52">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  </div>
);

const ProductRows = () => {
  const { t } = useI18n();
  const { country } = useCountry();
  const deals = useProducts("deals", country.code);
  const best = useProducts("best", country.code);

  if (deals.length === 0 && best.length === 0) return null;

  return (
    <>
      {deals.length > 0 && (
        <section className="bg-secondary/30 py-10 md:py-14">
          <div className="container">
            <SectionHeader
              title={t("sec_deals")}
              subtitle="أفضل الأسعار المخفّضة من متاجر المول"
              linkTo="/deals"
            />
            <Row products={deals} />
          </div>
        </section>
      )}

      {best.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container">
            <SectionHeader
              title="الأكثر مبيعاً"
              subtitle="العروض الأعلى طلباً من متاجرنا"
              linkTo="/shop"
            />
            <Row products={best} />
          </div>
        </section>
      )}
    </>
  );
};

export default ProductRows;
