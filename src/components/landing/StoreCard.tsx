import { Link } from "react-router-dom";
import { ArrowLeft, BadgeCheck, MapPin, Star } from "lucide-react";
import { motion } from "framer-motion";

export interface MallStore {
  id: string;
  name: string;
  slug?: string;
  logo_url?: string | null;
  cover_url?: string | null;
  city?: string | null;
  rating?: number | null;
  total_sales?: number | null;
  is_verified?: boolean | null;
  is_featured?: boolean | null;
  theme_color?: string | null;
}

const StoreCard = ({ store, index = 0 }: { store: MallStore; index?: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: (index % 10) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to={`/store/${store.id}`}
        className="group block overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/45 hover:shadow-[0_20px_50px_-14px_hsl(42_85%_48%/0.35)]"
      >
        {/* Cover — unified navy/gold identity */}
        <div className="relative h-24 overflow-hidden bg-gradient-to-br from-slate-900 via-[hsl(230_32%_12%)] to-slate-950">
          {store.cover_url ? (
            <img
              src={store.cover_url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="dot-pattern absolute inset-0 opacity-50" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
          {store.is_featured && (
            <span className="absolute end-2.5 top-2.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-sm">
              مميز
            </span>
          )}
        </div>

        {/* Logo + body */}
        <div className="relative px-4 pb-4">
          <div className="-mt-7 mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 font-display text-xl font-bold text-amber-300 shadow-lg ring-2 ring-amber-400/60 ring-offset-2 ring-offset-card">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} loading="lazy" className="h-full w-full object-cover" />
            ) : (
              store.name?.[0] ?? "C"
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-display text-sm font-bold text-foreground">{store.name}</h3>
            {store.is_verified && <BadgeCheck className="h-4 w-4 shrink-0 text-amber-500" />}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {Number(store.rating ?? 0).toFixed(1)}
            </span>
            {store.city && (
              <span className="flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3" /> {store.city}
              </span>
            )}
          </div>

          {/* Footer row — reveal CTA on hover */}
          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
            <span className="text-[11px] text-muted-foreground">
              {store.total_sales ? `${Number(store.total_sales).toLocaleString()} عملية بيع` : "متجر المول"}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">
              زيارة المتجر <ArrowLeft className="h-3 w-3" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default StoreCard;
