import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CURRENCY_META } from "@/lib/countries";

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number; // معامل التحويل من الريال اليمني إلى هذه العملة
}

// كل عملات الدول المدعومة في المول (~65 دولة) — المصدر الموحّد: lib/countries
export const currencies: Record<string, Currency> = Object.fromEntries(
  Object.entries(CURRENCY_META).map(([code, m]) => [
    code,
    { code, name: m.name, symbol: m.symbol, rate: m.rate },
  ])
);

interface CurrencyCtx {
  currentCurrency: Currency;
  setCurrency: (code: string) => void;
}

const Ctx = createContext<CurrencyCtx>({
  currentCurrency: currencies.YER,
  setCurrency: () => {},
});

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currentCurrency, setCurrencyState] = useState<Currency>(() => {
    if (typeof window === "undefined") return currencies.YER;
    const saved = localStorage.getItem("ciar-currency");
    return saved && currencies[saved] ? currencies[saved] : currencies.YER;
  });

  const setCurrency = (code: string) => {
    if (currencies[code]) {
      setCurrencyState(currencies[code]);
      localStorage.setItem("ciar-currency", code);
    }
  };

  // مزامنة مع اختيار الدولة (يُحدّث نفس مفتاح التخزين)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "ciar-currency" && e.newValue && currencies[e.newValue]) {
        setCurrencyState(currencies[e.newValue]);
      }
    };
    const onCustom = (e: Event) => {
      const code = (e as CustomEvent<string>).detail;
      if (code && currencies[code]) setCurrencyState(currencies[code]);
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("ciar-currency-change", onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("ciar-currency-change", onCustom);
    };
  }, []);

  return (
    <Ctx.Provider value={{ currentCurrency, setCurrency }}>
      {children}
    </Ctx.Provider>
  );
};

export const useCurrency = () => useContext(Ctx);
