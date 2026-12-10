import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, Star } from "lucide-react";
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
  theme_color?: string | null;
}

const StoreCard = ({ store, index = 0 }: { store: MallStore; index?: number }) => {
  const accent = store.theme_color || "#C9A227";
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 10) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to={`/store/${store.id}`}
        className="group block overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_20px_50px_-12px_hsl(42_85%_48%/0.25)]"
      >
        {/* Cover */}
        <div className="relative h-20 overflow-hidden" style={{ background: `linear-gradient(135deg, ${accent}30, ${accent}10)` }}>
          {store.cover_url && (
            <img src={store.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          )}
        </div>

        {/* Logo + body */}
        <div className="relative px-4 pb-4">
          <div
            className="-mt-6 mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border-2 border-card text-lg font-black text-white shadow-md"
            style={{ background: accent }}
          >
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} loading="lazy" className="h-full w-full object-cover" />
            ) : (
              store.name?.[0] ?? "C"
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-bold text-foreground">{store.name}</h3>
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
        </div>
      </Link>
    </motion.div>
  );
};

export default StoreCard;
