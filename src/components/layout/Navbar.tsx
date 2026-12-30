import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { LogOut, LayoutDashboard, ShoppingCart, Heart, Bell, Wallet, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/hooks/useI18n";
import { useCart } from "@/hooks/useCart";
import { ROLES } from "@/lib/roles";
import { supabase } from "@/integrations/supabase/client";
import LanguageSwitcher from "@/components/common/LanguageSwitcher";
import ThemeToggle from "@/components/common/ThemeToggle";
import CountryPicker from "@/components/common/CountryPicker";

const NAV_LINKS = [
  { key: "nav_home", to: "/" },
  { key: "nav_mall", to: "/shop" },
  { key: "nav_categories", to: "/categories" },
  { key: "nav_deals", to: "/deals" },
  { key: "nav_new", to: "/new-arrivals" },
];

const Navbar = () => {
  const { user, roles, signOut } = useAuth();
  const { t } = useI18n();
  const { count } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  // النافبار الشفاف فوق الهيرو الداكن في الرئيسية فقط — بقية الصفحات مصمت ليبقى مقروءاً
  const solid = scrolled || pathname !== "/";
  const primaryRolePath = ROLES.find((r) => roles.includes(r.id))?.path ?? "/auth";

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false).then(({ count }) => setUnread(count ?? 0));
  }, [user]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        solid
          ? "glass border-b border-primary/15 shadow-[0_4px_30px_-8px_hsl(42_85%_48%/0.25)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      {/* hairline gold glow when pinned */}
      <div className={`glow-line-gold absolute inset-x-0 bottom-0 transition-opacity duration-500 ${solid ? "opacity-60" : "opacity-0"}`} />
      <div className={`container relative flex items-center justify-between gap-2 transition-all duration-500 ${solid ? "h-14" : "h-16"}`}>
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/" className="flex items-baseline gap-2 group">
            <span className={`brand-logo-text text-3xl sm:text-4xl ${solid ? "" : "brand-logo-on-dark"}`}>CIAR</span>
            <span className={`hidden font-display text-xl font-bold tracking-wide sm:block ${solid ? "text-foreground" : "text-white"}`}>
              {t("mall_word")}
            </span>
          </Link>
        </div>

        {/* Real flex centering — the nav yields space to the logo and the
            action cluster instead of overlapping them at medium widths, and
            only appears on wide screens where all three zones fit. */}
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:flex 2xl:gap-7">
          {NAV_LINKS.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`group relative shrink-0 whitespace-nowrap py-2 text-sm font-semibold tracking-wide transition-colors duration-300 ${
                  active
                    ? solid ? "text-primary" : "text-amber-300"
                    : solid ? "text-foreground/75 hover:text-foreground" : "text-white/80 hover:text-white"
                }`}
              >
                {t(l.key)}
                <span
                  className={`absolute -bottom-0.5 right-0 h-[2px] rounded-full bg-gradient-to-l from-amber-300 via-amber-400 to-yellow-500 transition-all duration-300 ease-out ${
                    active ? "w-full shadow-[0_0_10px_rgba(251,191,36,0.7)]" : "w-0 group-hover:w-full group-hover:shadow-[0_0_10px_rgba(251,191,36,0.7)]"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex min-w-0 shrink-0 items-center justify-end gap-0.5 sm:gap-1.5">
          <CountryPicker onLight={!solid} />
          <div className="hidden sm:block">
            <ThemeToggle onLight={!solid} />
          </div>
          <div className="shrink-0 sm:me-1">
            <LanguageSwitcher compact />
          </div>
          {user && (
            <>
              <Button variant="ghost" size="icon" onClick={() => navigate("/wishlist")} aria-label="مفضلة" className="hidden sm:inline-flex"><Heart className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("/wallet")} aria-label="محفظة" className="hidden sm:inline-flex"><Wallet className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("/notifications")} aria-label="إشعارات" className="relative">
                <Bell className="h-4 w-4" />
                {unread > 0 && <span className="absolute top-1 end-1 h-2 w-2 rounded-full bg-accent" />}
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" onClick={() => navigate("/cart")} aria-label="سلة" className="relative">
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">{count}</span>}
          </Button>
          {user ? (
            <>
              <Button variant="outline" size="sm" onClick={() => navigate(primaryRolePath)} className="hidden md:flex">
                <LayoutDashboard className="ms-2 h-4 w-4" /> لوحتي
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("/profile")} aria-label="ملف" className="hidden sm:inline-flex"><User className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="خروج" className="hidden sm:inline-flex"><LogOut className="h-4 w-4" /></Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")} className="hidden sm:inline-flex">{t("sign_in")}</Button>
              <Button variant="hero" size="sm" onClick={() => navigate("/auth?mode=signup")} className="hidden sm:inline-flex">ابدأ</Button>
            </>
          )}
          <Button variant="ghost" size="icon" onClick={() => navigate("/search")} aria-label="القائمة" className="sm:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
