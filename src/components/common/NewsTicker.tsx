import { Megaphone } from "lucide-react";
import { useSiteContent, DEFAULT_TICKER, type TickerContent } from "@/hooks/useSiteContent";

/** شريط أخبار متحرك — يُدار بالكامل من لوحة الأدمن */
const NewsTicker = () => {
  const ticker = useSiteContent<TickerContent>("news_ticker", DEFAULT_TICKER);
  if (!ticker.enabled || ticker.items.filter(Boolean).length === 0) return null;

  const items = ticker.items.filter(Boolean);
  // نكرر المحتوى لملء الشاشة وتحقيق حلقة سلسة
  const loop = [...items, ...items, ...items, ...items];

  return (
    <div className="relative overflow-hidden border-b border-amber-300/20 bg-[hsl(209_63%_8%)] pb-2 pt-[calc(4rem+0.5rem)]" dir="ltr">
      <div className="absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 bg-gradient-to-l from-[#F97316] to-[#EA580C] px-3 text-white" dir="rtl">
        <Megaphone className="h-3.5 w-3.5" />
        <span className="hidden text-[11px] font-bold sm:block">آخر الأخبار</span>
      </div>
      <div
        className="flex w-max items-center gap-10 whitespace-nowrap"
        style={{ animation: `ticker-scroll ${Math.max(ticker.speed, 5)}s linear infinite` }}
      >
        {loop.map((item, i) => (
          <span key={i} className="flex items-center gap-10 text-xs font-semibold text-amber-100/90" dir="rtl">
            {item}
            <span className="h-1 w-1 rounded-full bg-amber-400/70" />
          </span>
        ))}
      </div>
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(25%); }
        }
      `}</style>
    </div>
  );
};

export default NewsTicker;
