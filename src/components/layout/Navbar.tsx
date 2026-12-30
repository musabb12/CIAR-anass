import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LogOut, LayoutDashboard, ShoppingCart, Heart, Bell, Wallet, User, Menu,
  Home, Store, LayoutGrid, BadgePercent, Sparkles, Search, Package, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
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
  const { t, dir } = useI18n();
  const { count } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState("");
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
          <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label={t("menu_title")} className="xl:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Mobile navigation drawer — real menu instead of the old /search redirect */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side={dir === "rtl" ? "right" : "left"} className="flex w-[300px] flex-col gap-0 p-0">
          <SheetHeader className="border-b border-border/60 px-5 py-4 text-start">
            <SheetTitle className="flex items-baseline gap-2">
              <span className="brand-logo-text text-2xl">CIAR</span>
              <span className="font-display text-lg font-bold">{t("mall_word")}</span>
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            {/* search shortcut */}
            <form
              className="mb-4 flex items-center gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2"
              onSubmit={(e) => {
                e.preventDefault();
                const q = menuQuery.trim();
                setMenuOpen(false);
                navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/search");
                setMenuQuery("");
              }}
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                placeholder={t("menu_search_ph")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
              />
            </form>

            {/* shopping links */}
            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70">{t("menu_shop_section")}</p>
            <nav className="mb-4 flex flex-col">
              {[
                { key: "nav_home", to: "/", icon: Home },
                { key: "nav_mall", to: "/shop", icon: Store },
                { key: "nav_categories", to: "/categories", icon: LayoutGrid },
                { key: "nav_deals", to: "/deals", icon: BadgePercent },
                { key: "nav_new", to: "/new-arrivals", icon: Sparkles },
              ].map(({ key, to, icon: Icon }) => {
                const active = pathname === to || pathname.startsWith(to + "/");
                return (
                  <button
                    key={to}
                    onClick={() => { setMenuOpen(false); navigate(to); }}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-muted/60"
                    }`}
                  >
                    <Icon className={`h-[18px] w-[18px] ${active ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="flex-1 text-start">{t(key)}</span>
                    <ChevronLeft className={`h-4 w-4 text-muted-foreground/40 transition-transform group-hover:-translate-x-0.5 ${dir === "ltr" ? "rotate-180" : ""}`} />
                  </button>
                );
              })}
            </nav>

            {/* account links */}
            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70">{t("menu_account_section")}</p>
            {user ? (
              <nav className="flex flex-col">
                {[
                  { label: t("my_dashboard"), to: primaryRolePath, icon: LayoutDashboard },
                  { label: t("profile"), to: "/profile", icon: User },
                  { label: t("orders"), to: "/orders", icon: Package },
                  { label: t("wishlist_title"), to: "/wishlist", icon: Heart },
                  { label: t("wallet"), to: "/wallet", icon: Wallet },
                  { label: t("notifications_label"), to: "/notifications", icon: Bell, badge: unread },
                  { label: t("cart"), to: "/cart", icon: ShoppingCart, badge: count },
                ].map(({ label, to, icon: Icon, badge }) => (
                  <button
                    key={to}
                    onClick={() => { setMenuOpen(false); navigate(to); }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted/60"
                  >
                    <Icon className="h-[18px] w-[18px] text-muted-foreground" />
                    <span className="flex-1 text-start">{label}</span>
                    {badge ? (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground">{badge}</span>
                    ) : null}
                  </button>
                ))}
              </nav>
            ) : (
              <div className="flex flex-col gap-2 px-2 pt-1">
                <Button variant="hero" onClick={() => { setMenuOpen(false); navigate("/auth?mode=signup"); }}>{t("start_now")}</Button>
                <Button variant="outline" onClick={() => { setMenuOpen(false); navigate("/auth"); }}>{t("sign_in")}</Button>
              </div>
            )}
          </div>

          {user && (
            <div className="border-t border-border/60 p-3">
              <button
                onClick={() => { setMenuOpen(false); signOut(); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="h-[18px] w-[18px]" />
                {t("logout")}
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default Navbar;
