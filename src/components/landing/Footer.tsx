import { Link } from "react-router-dom";
import { useSiteContent, DEFAULT_FOOTER, type FooterContent } from "@/hooks/useSiteContent";

const COLS = [
  {
    title: "المول",
    links: [
      { label: "المتجر", to: "/shop" },
      { label: "دليل المتاجر", to: "/stores" },
      { label: "العروض", to: "/deals" },
      { label: "الجديد", to: "/new-arrivals" },
    ],
  },
  {
    title: "الحساب",
    links: [
      { label: "تسجيل الدخول", to: "/auth" },
      { label: "إنشاء حساب", to: "/auth?mode=signup" },
      { label: "المحفظة", to: "/wallet" },
      { label: "طلباتي", to: "/orders" },
    ],
  },
  {
    title: "الدعم",
    links: [
      { label: "مركز المساعدة", to: "/support" },
      { label: "من نحن", to: "/about" },
      { label: "تتبع الطلب", to: "/tracking" },
    ],
  },
];

const Footer = () => {
  const footer = useSiteContent<FooterContent>("footer", DEFAULT_FOOTER);
  return (
  <footer className="relative overflow-hidden bg-[hsl(209_63%_10%)] py-14 text-slate-300">
    <div className="dot-pattern absolute inset-0 opacity-40" />
    <div className="glow-line-gold absolute inset-x-0 top-0" />
    <div className="container relative">
      <div className="grid grid-cols-2 gap-10 pb-10 md:grid-cols-5">
        <div className="col-span-2">
          <div className="mb-4">
            <span className="brand-logo-text text-4xl">CIAR</span>
            <div className="mt-3 text-[10px] tracking-[0.35em] text-amber-200/50">MALL · GLOBAL COMMERCE</div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            {footer.about || "مول CIAR — عالم التسوق في مكان واحد. متاجر موثّقة، توصيل ذكي، ومحفظة موحّدة لتجربة شراء سلسة وآمنة."}
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-bold text-amber-100">{col.title}</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {col.links.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="transition-colors hover:text-amber-300">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-between gap-3 border-t border-amber-200/10 pt-6 text-xs text-slate-500 md:flex-row">
        <div>© {new Date().getFullYear()} مول CIAR — كل الحقوق محفوظة.</div>
        <div className="flex items-center gap-4">
          {footer.email && <a href={`mailto:${footer.email}`} className="transition hover:text-amber-300" dir="ltr">{footer.email}</a>}
          {footer.phone && <a href={`tel:${footer.phone}`} className="transition hover:text-amber-300" dir="ltr">{footer.phone}</a>}
          <span className="text-amber-200/60">معنا مستقبلك أفضل</span>
        </div>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
