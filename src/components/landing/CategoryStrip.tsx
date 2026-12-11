import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "@/components/landing/SectionHeader";

const IMG = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=480&q=70`;

const CATEGORY_IMAGES: Record<string, string> = {
  electronics: IMG("photo-1498049794561-7780e7231661"),
  fashion: IMG("photo-1445205170230-053b83016050"),
  food: IMG("photo-1504674900247-0877df9cc836"),
  home: IMG("photo-1586023492125-27b2c045efd7"),
  beauty: IMG("photo-1596462502278-27bfdc403348"),
  sports: IMG("photo-1461896836934-ffe607ba8211"),
  kids: IMG("photo-1596461404969-9ae70f2830c1"),
  books: IMG("photo-1512820790803-83ca734da794"),
  health: IMG("photo-1576091160399-112ba8d25d1d"),
  education: IMG("photo-1522202176988-66273c2fd55f"),
  freelancers: IMG("photo-1504148455328-c376907d081c"),
  trade: IMG("photo-1486406146926-c627a92ad1ab"),
  restaurants: IMG("photo-1517248135467-4c7edcad34c4"),
  tourism: IMG("photo-1488646953014-85cb44e25828"),
  services: IMG("photo-1581578731548-c64695cc6952"),
};
const FALLBACK_IMAGE = IMG("photo-1472851294608-062f824d29cc");

const CategoryStrip = () => {
  const [cats, setCats] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("categories")
      .select("id,name_ar,slug")
      .is("parent_id", null)
      .order("display_order")
      .then(({ data }) => setCats(data ?? []));
  }, []);

  if (cats.length === 0) return null;

  return (
    <section className="relative py-10 md:py-14">
      <div className="dot-pattern pointer-events-none absolute inset-0 opacity-30" />
      <div className="container relative">
        <SectionHeader title="تسوّق حسب الفئة" linkTo="/categories" linkLabel="كل الفئات" />
      </div>

      {/* Single horizontal scrollable row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-x-auto pb-3 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5"
      >
        <div className="container flex w-max snap-x snap-mandatory gap-3">
          {cats.map((c) => (
            <Link
              key={c.id}
              to={c.slug ? `/category/${c.slug}` : "/categories"}
              className="group relative block w-32 shrink-0 snap-start overflow-hidden rounded-2xl border border-primary/10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_14px_35px_-10px_hsl(42_85%_48%/0.3)] sm:w-40"
            >
              <div className="relative h-24 overflow-hidden sm:h-28">
                <img
                  src={(c.slug && CATEGORY_IMAGES[c.slug]) || FALLBACK_IMAGE}
                  alt={c.name_ar}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                {/* light readability overlay — fades slightly on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent transition-opacity duration-300 group-hover:opacity-60" />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 pb-2.5">
                <span className="h-[2px] w-0 rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 transition-all duration-400 group-hover:w-8" />
                <span className="px-2 text-center text-xs font-bold leading-tight text-white drop-shadow-sm sm:text-[13px]">
                  {c.name_ar}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default CategoryStrip;
