import { Link } from "react-router-dom";
import { Heart, Star, Plus, Eye } from "lucide-react";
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
  /** عرض سريع منبثق */
  onQuickView?: (product: any) => void;
}

const ProductCard = ({ product, large = false, onQuickView }: Props) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggle } = useWishlist();
  const fav = isInWishlist(product.id);
  const price = Number(product.discount_price ?? product.price);
  const hasDiscount = product.discount_price && Number(product.discount_price) < Number(product.price);
  const discountPct = hasDiscount ? Math.round((1 - Number(product.discount_price) / Number(product.price)) * 100) : 0;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/40 bg-card transition-all duration-400 hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-[0_18px_40px_-16px_rgba(15,42,67,0.28)]">
      {/* الصورة */}
      <Link to={`/product/${product.id}`} className={`relative block overflow-hidden bg-secondary/20 ${large ? "aspect-[4/3] xl:aspect-auto xl:flex-1" : "aspect-square"}`}>
        <img
          src={product.images?.[0] ?? "/placeholder.svg"}
          alt={product.name}
          loading="lazy"
          onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith("/placeholder.svg")) t.src = "/placeholder.svg"; }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />

        {hasDiscount && (
          <span className="absolute start-2 top-2 rounded-full bg-[#F97316] px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            -{discountPct}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-black/55 py-1.5 text-center text-[10px] font-bold tracking-widest text-white backdrop-blur-sm">
            نفذ المخزون
          </span>
        )}

        <button
          onClick={(e) => { e.preventDefault(); toggle(product.id); }}
          className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 shadow-md backdrop-blur transition-all duration-300 hover:scale-110 dark:bg-black/50"
          aria-label="مفضلة"
        >
          <Heart className={`h-3.5 w-3.5 transition-colors ${fav ? "fill-[#F97316] text-[#F97316]" : "text-slate-700 dark:text-slate-200"}`} />
        </button>

        {/* شريط الإجراءات — ينزلق عند التمرير */}
        {product.stock > 0 && (
          <div className="absolute inset-x-2 bottom-2 flex translate-y-12 gap-1.5 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            <button
              onClick={(e) => { e.preventDefault(); addToCart(product.id); }}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[hsl(209_63%_16%)]/95 text-xs font-bold text-white shadow-xl backdrop-blur transition-colors hover:bg-[#F97316]"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة
            </button>
            {onQuickView && (
              <button
                onClick={(e) => { e.preventDefault(); onQuickView(product); }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-slate-800 shadow-xl backdrop-blur transition-colors hover:bg-amber-400 hover:text-white"
                aria-label="عرض سريع"
              >
                <Eye className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </Link>

      {/* التفاصيل — مدمجة */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-foreground/80">{Number(product.rating).toFixed(1)}</span>
          <span>({product.reviews_count})</span>
          {product.stock > 0 && product.stock < 10 && (
            <span className="ms-auto font-semibold text-[#F97316]">بقيت {product.stock}</span>
          )}
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className={`font-semibold leading-snug text-foreground transition-colors line-clamp-2 hover:text-amber-600 dark:hover:text-amber-400 ${large ? "text-sm xl:text-base" : "text-[13px]"} min-h-[2.4em]`}>
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-1.5 pt-1">
          <span className={`font-black text-[hsl(209_63%_16%)] dark:text-amber-300 ${large ? "text-lg" : "text-sm"}`}>
            {formatYER(price)}
          </span>
          {hasDiscount && (
            <span className="text-[10px] text-muted-foreground line-through">{formatYER(product.price)}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
