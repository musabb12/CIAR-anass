import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "@/components/landing/SectionHeader";

const MALL_SLUGS = [
  "electronics", "fashion", "food", "home", "beauty",
  "sports", "kids", "books", "sweets", "pharmacies",
];

const IMG = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=75`;

const CATEGORY_IMAGES: Record<string, string> = {
  electronics: IMG("photo-1498049794561-7780e7231661"),
  fashion: IMG("photo-1445205170230-053b83016050"),
  food: IMG("photo-1504674900247-0877df9cc836"),
  home: IMG("photo-1586023492125-27b2c045efd7"),
  beauty: IMG("photo-1596462502278-27bfdc403348"),
  sports: IMG("photo-1461896836934-ffe607ba8211"),
  kids: IMG("photo-1596461404969-9ae70f2830c1"),
  books: IMG("photo-1512820790803-83ca734da794"),
  sweets: IMG("photo-1551024506-0bccd828d307"),
  pharmacies: IMG("photo-1584308666744-24d5c474f2ae"),
};
const FALLBACK_IMAGE = IMG("photo-1472851294608-062f824d29cc");

const CategoryStrip = () => {
  const [cats, setCats] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("categories")
      .select("id,name_ar,slug")
      .in("slug", MALL_SLUGS)
      .order("display_order")
      .then(({ data }) => setCats(data ?? []));
  }, []);

  if (cats.length === 0) return null;

  return (
    <section className="relative py-12 md:py-16">
      <div className="dot-pattern pointer-events-none absolute inset-0 opacity-30" />
      <div className="container relative">
        <SectionHeader title="تسوّق حسب الفئة" linkTo="/categories" linkLabel="كل الفئات" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {cats.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to={c.slug ? `/category/${c.slug}` : "/categories"}
                className="group relative block h-36 overflow-hidden rounded-2xl border border-primary/10 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_45px_-12px_hsl(42_85%_48%/0.3)] sm:h-44"
              >
                <img
                  src={(c.slug && CATEGORY_IMAGES[c.slug]) || FALLBACK_IMAGE}
                  alt={c.name_ar}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 pb-3.5">
                  <span className="h-[2px] w-0 rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 transition-all duration-500 group-hover:w-10" />
                  <span className="px-2 text-center text-sm font-bold leading-tight text-white drop-shadow-md sm:text-base">
                    {c.name_ar}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryStrip;
