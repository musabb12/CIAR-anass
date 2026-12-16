import { useMemo, useState } from "react";
import { Check, ChevronDown, Globe, MapPin, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { COUNTRIES } from "@/lib/countries";
import { useCountry } from "@/hooks/useCountry";

const REGION_LABEL: Record<string, string> = {
  mena: "الشرق الأوسط والعالم العربي",
  asia: "آسيا",
  europe: "أوروبا",
  americas: "الأمريكيتان",
  africa: "أفريقيا",
};

const CountryPicker = ({ onLight = false }: { onLight?: boolean }) => {
  const { country, detected, detecting, ipCity, setCountry } = useCountry();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const grouped = useMemo(() => {
    const list = q.trim()
      ? COUNTRIES.filter((c) => c.nameAr.includes(q.trim()) || c.code.toLowerCase().includes(q.trim().toLowerCase()))
      : COUNTRIES;
    const groups: Record<string, typeof list> = {};
    for (const c of list) (groups[c.region] ??= []).push(c);
    return groups;
  }, [q]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all duration-300 hover:border-primary/60 hover:shadow-[0_0_15px_hsl(42_85%_48%/0.25)] ${
            onLight
              ? "border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20"
              : "border-border bg-card/60 text-foreground backdrop-blur hover:bg-primary/10"
          }`}
          aria-label="اختر الدولة"
        >
          <MapPin className="h-3.5 w-3.5 text-amber-400" />
          <span>{country.flag}</span>
          <span className="hidden md:inline">{country.nameAr}</span>
          <ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="center" className="w-80 p-0" sideOffset={10}>
        <div className="border-b border-border/60 p-3">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-foreground">
            <Globe className="h-4 w-4 text-primary" />
            اختر دولتك — العروض والعملة تتغير حسبها
          </div>
          {detected && !detecting && (
            <div className="mb-2 flex flex-col gap-1 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-700 dark:text-amber-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                تم تحديد موقعك تلقائياً: {country.flag} {country.nameAr}{ipCity ? ` — ${ipCity}` : ""}
              </span>
              <span className="opacity-70">يمكنك تغييره</span>
            </div>
          )}
          <div className="relative">
            <Search className="absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن دولة..."
              className="h-9 w-full rounded-lg border border-input bg-background pe-9 ps-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto p-1.5">
          {Object.entries(grouped).map(([region, list]) => (
            <div key={region}>
              <div className="px-2.5 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {REGION_LABEL[region]}
              </div>
              {list.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { setCountry(c.code); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-primary/10 ${
                    c.code === country.code ? "bg-primary/10 font-bold" : ""
                  }`}
                >
                  <span className="text-base">{c.flag}</span>
                  <span className="flex-1 text-start">{c.nameAr}</span>
                  <span className="text-[10px] text-muted-foreground">{c.currency}</span>
                  {c.code === country.code && <Check className="h-4 w-4 text-primary" />}
                </button>
              ))}
            </div>
          ))}
          {Object.keys(grouped).length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">لا توجد نتائج</div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default CountryPicker;
