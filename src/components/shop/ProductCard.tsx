import { Link } from "react-router-dom";
import { Heart, Star, Plus } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { formatYER } from "@/lib/format";

interface Props {
  product: {
    id: string;
    name: string;
    price: number;
    discount_price: number | null;
    images: string[];
    rating: number;
    reviews_count: number;
    stock: number;
  };
  /** بطاقة عريضة كبيرة (للموزاييك) */
  large?: boolean;
}

const ProductCard = ({ product, large = false }: Props) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggle } = useWishlist();
  const fav = isInWishlist(product.id);
  const price = Number(product.discount_price ?? product.price);
  const hasDiscount = product.discount_price && Number(product.discount_price) < Number(product.price);
  const discountPct = hasDiscount ? Math.round((1 - Number(product.discount_price) / Number(product.price)) * 100) : 0;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/40 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-[0_24px_50px_-20px_rgba(15,42,67,0.25)]">
      {/* الصورة — طولية بأسلوب المجلات */}
      <Link to={`/product/${product.id}`} className={`relative block overflow-hidden bg-secondary/20 ${large ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-[4/5]"}`}>
        <img
          src={product.images?.[0] ?? "/placeholder.svg"}
          alt={product.name}
          loading="lazy"
          onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith("/placeholder.svg")) t.src = "/placeholder.svg"; }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        {/* تدرج خفيف أسفل الصورة */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/15 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {hasDiscount && (
          <span className="absolute start-3 top-3 rounded-full bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
            خصم {discountPct}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-black/55 py-2 text-center text-xs font-bold tracking-widest text-white backdrop-blur-sm">
            نفذ المخزون
          </span>
        )}

        <button
          onClick={(e) => { e.preventDefault(); toggle(product.id); }}
          className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 shadow-md backdrop-blur transition-all duration-300 hover:scale-110 hover:bg-white dark:bg-black/50 dark:hover:bg-black/70"
          aria-label="مفضلة"
        >
          <Heart className={`h-4 w-4 transition-colors ${fav ? "fill-[#F97316] text-[#F97316]" : "text-slate-700 dark:text-slate-200"}`} />
        </button>

        {/* إضافة سريعة — تنزلق من أسفل الصورة عند التمرير */}
        {product.stock > 0 && (
          <div className="absolute inset-x-3 bottom-3 translate-y-14 opacity-0 transition-all duration-400 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            <button
              onClick={(e) => { e.preventDefault(); addToCart(product.id); }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[hsl(209_63%_16%)]/95 text-sm font-bold text-white shadow-xl backdrop-blur transition-colors hover:bg-[#F97316]"
            >
              <Plus className="h-4 w-4" />
              إضافة سريعة
            </button>
          </div>
        )}
      </Link>

      {/* التفاصيل — تحريرية نظيفة */}
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-foreground/80">{Number(product.rating).toFixed(1)}</span>
          <span>({product.reviews_count})</span>
          {product.stock > 0 && product.stock < 10 && (
            <span className="ms-auto font-semibold text-[#F97316]">بقيت {product.stock} فقط</span>
          )}
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className={`font-semibold leading-snug text-foreground transition-colors line-clamp-2 hover:text-amber-600 dark:hover:text-amber-400 ${large ? "text-base lg:text-lg" : "text-sm"}`}>
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className={`font-black text-[hsl(209_63%_16%)] dark:text-amber-300 ${large ? "text-xl" : "text-base"}`}>
            {formatYER(price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">{formatYER(product.price)}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
