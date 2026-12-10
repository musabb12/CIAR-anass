import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "@/components/landing/SectionHeader";

const MALL_SLUGS = [
  "electronics", "fashion", "food", "home", "beauty",
  "sports", "kids", "books", "sweets", "pharmacies",
];

const renderIcon = (name: string | null) => {
  const Icon = name ? (Icons as any)[name] : null;
  return Icon ? <Icon className="h-5 w-5" /> : <Icons.LayoutGrid className="h-5 w-5" />;
};

const CategoryStrip = () => {
  const [cats, setCats] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("categories")
      .select("id,name_ar,slug,icon")
      .in("slug", MALL_SLUGS)
      .order("display_order")
      .then(({ data }) => setCats(data ?? []));
  }, []);

  if (cats.length === 0) return null;

  return (
    <section className="py-10 md:py-14">
      <div className="container">
        <SectionHeader title="تسوّق حسب الفئة" linkTo="/categories" linkLabel="كل الفئات" />
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10">
          {cats.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: i * 0.03, ease: "easeOut" }}
            >
              <Link
                to={c.slug ? `/category/${c.slug}` : "/categories"}
                className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border/60 bg-card py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-400">
                  {renderIcon(c.icon)}
                </span>
                <span className="px-1 text-center text-[11px] font-semibold leading-tight text-foreground">{c.name_ar}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryStrip;
