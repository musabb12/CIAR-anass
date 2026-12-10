import { Link } from "react-router-dom";
import { Hexagon } from "lucide-react";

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
      { label: "الوظائف", to: "/jobs" },
    ],
  },
];

const Footer = () => (
  <footer className="mt-6 border-t border-border/50 bg-card/50 py-12">
    <div className="container">
      <div className="grid grid-cols-2 gap-8 pb-10 md:grid-cols-5">
        <div className="col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <Hexagon className="h-7 w-7 text-emerald-500" strokeWidth={1.5} />
            <div>
              <div className="font-cyber font-bold text-gradient-primary">مول CIAR</div>
              <div className="text-[10px] tracking-widest text-muted-foreground">GLOBAL COMMERCE</div>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            مول CIAR — عالم التسوق في مكان واحد. متاجر موثّقة، توصيل ذكي، ومحفظة موحّدة لتجربة شراء سلسة وآمنة.
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-3 text-sm font-bold">{col.title}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="transition-colors hover:text-emerald-500">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-between gap-3 border-t border-border/50 pt-6 text-xs text-muted-foreground md:flex-row">
        <div>© {new Date().getFullYear()} مول CIAR — كل الحقوق محفوظة.</div>
        <div>معنا مستقبلك أفضل</div>
      </div>
    </div>
  </footer>
);

export default Footer;
