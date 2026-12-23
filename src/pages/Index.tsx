import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import CategoryStrip from "@/components/landing/CategoryStrip";
import MallStores from "@/components/landing/MallStores";
import ProductRows from "@/components/landing/ProductRows";
import PaymentMethods from "@/components/landing/PaymentMethods";
import Footer from "@/components/landing/Footer";
import NewsTicker from "@/components/common/NewsTicker";
import { useSiteContent, DEFAULT_HOME_SECTIONS, type HomeSectionsContent, type HomeSectionKey } from "@/hooks/useSiteContent";
import { Truck, ShieldCheck, RotateCcw, BadgePercent } from "lucide-react";
import type { ReactNode } from "react";

const TRUST = [
  { icon: Truck, label: "توصيل سريع", sub: "لكل المتاجر في المول" },
  { icon: ShieldCheck, label: "متاجر موثّقة", sub: "اعتماد رسمي لكل بائع" },
  { icon: RotateCcw, label: "إرجاع سهل", sub: "سياسة استرجاع مرنة" },
  { icon: BadgePercent, label: "عروض يومية", sub: "خصومات حقيقية من المتاجر" },
];

const Divider = () => <div className="section-divider-gold mx-auto max-w-7xl" />;

const TrustStrip = () => (
  <section className="border-t border-border/50 py-10">
    <div className="container grid grid-cols-2 gap-4 md:grid-cols-4">
      {TRUST.map((t) => (
        <div key={t.label} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <t.icon className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-foreground">{t.label}</div>
            <div className="text-[11px] text-muted-foreground">{t.sub}</div>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const Index = () => {
  const sections = useSiteContent<HomeSectionsContent>("home_sections", DEFAULT_HOME_SECTIONS);

  const renderSection = (key: HomeSectionKey): ReactNode => {
    if (sections.hidden.includes(key)) return null;
    switch (key) {
      case "hero": return <><Hero /><div className="glow-line-gold" /></>;
      case "categories": return <><CategoryStrip /><Divider /></>;
      case "stores": return <><MallStores /><Divider /></>;
      case "products": return <><ProductRows /><Divider /></>;
      case "payments": return <PaymentMethods />;
      case "trust": return <TrustStrip />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <NewsTicker />
      {sections.order.map((key) => (
        <div key={key}>{renderSection(key)}</div>
      ))}
      <Footer />
    </div>
  );
};

export default Index;
