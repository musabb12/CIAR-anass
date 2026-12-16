import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { COUNTRIES, Country, findCountry } from "@/lib/countries";

interface CountryCtx {
  country: Country;
  detected: boolean;   // true when picked automatically via IP
  detecting: boolean;
  /** City/region resolved from the visitor's IP, e.g. "Khartoum" */
  ipCity: string | null;
  setCountry: (code: string) => void;
}

const DEFAULT = findCountry("YE") ?? COUNTRIES[0];

const Ctx = createContext<CountryCtx>({
  country: DEFAULT,
  detected: false,
  detecting: true,
  ipCity: null,
  setCountry: () => {},
});

const syncCurrency = (currency: string) => {
  localStorage.setItem("ciar-currency", currency);
  window.dispatchEvent(new CustomEvent("ciar-currency-change", { detail: currency }));
};

interface IpResult { code: string; city: string | null }

async function detectByIp(): Promise<IpResult | null> {
  const apis: Array<() => Promise<IpResult | null>> = [
    async () => {
      const j = await fetch("https://ipwho.is/", { signal: AbortSignal.timeout(5000) }).then((r) => r.json());
      return j.success && j.country_code ? { code: j.country_code, city: j.city ?? null } : null;
    },
    async () => {
      const j = await fetch("https://api.country.is/", { signal: AbortSignal.timeout(5000) }).then((r) => r.json());
      return j.country ? { code: j.country, city: null } : null;
    },
    async () => {
      const j = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(5000) }).then((r) => r.json());
      return !j.error && j.country_code ? { code: j.country_code, city: j.city ?? null } : null;
    },
  ];
  for (const call of apis) {
    try {
      const r = await call();
      if (r && findCountry(r.code)) return r;
    } catch { /* try next provider */ }
  }
  return null;
}

export const CountryProvider = ({ children }: { children: ReactNode }) => {
  const [country, setCountryState] = useState<Country>(() => {
    if (typeof window === "undefined") return DEFAULT;
    const saved = localStorage.getItem("ciar-country");
    return findCountry(saved) ?? DEFAULT;
  });
  const [detected, setDetected] = useState(false);
  const [detecting, setDetecting] = useState(true);
  const [ipCity, setIpCity] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("ciar-country");
    if (saved) {
      syncCurrency(country.currency);
      setDetecting(false);
      return;
    }
    let alive = true;
    detectByIp().then((r) => {
      if (!alive) return;
      if (r) {
        const c = findCountry(r.code)!;
        setCountryState(c);
        syncCurrency(c.currency);
        setIpCity(r.city);
        localStorage.setItem("ciar-country", r.code);
        localStorage.setItem("ciar-country-detected", "1");
        setDetected(true);
      }
      setDetecting(false);
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCountry = (code: string) => {
    const c = findCountry(code);
    if (!c) return;
    setCountryState(c);
    localStorage.setItem("ciar-country", code);
    localStorage.removeItem("ciar-country-detected");
    setDetected(false);
    syncCurrency(c.currency);
  };

  return (
    <Ctx.Provider value={{ country, detected, detecting, ipCity, setCountry }}>
      {children}
    </Ctx.Provider>
  );
};

export const useCountry = () => useContext(Ctx);
