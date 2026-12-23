import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Megaphone, LayoutGrid, Type, Search, Palette, PanelBottom, Plus, Trash2,
  ArrowUp, ArrowDown, Save, Eye, EyeOff, Database, Copy, ExternalLink,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  useSiteContentAdmin, DEFAULT_TICKER, DEFAULT_HOME_SECTIONS, DEFAULT_PAGE_TEXTS,
  DEFAULT_SEO, DEFAULT_APPEARANCE, DEFAULT_FOOTER,
  type TickerContent, type HomeSectionsContent, type PageTextsContent,
  type SeoContent, type AppearanceContent, type FooterContent, type HomeSectionKey,
} from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";

const SECTION_LABELS: Record<HomeSectionKey, string> = {
  hero: "الهيرو (السلايدر الرئيسي)",
  categories: "شريط الأقسام",
  stores: "متاجر المول",
  products: "صفوف المنتجات والعروض",
  payments: "طرق الدفع",
  trust: "شريط الثقة",
};

const PAGE_LABELS: Record<string, string> = {
  "/shop": "المتجر",
  "/deals": "العروض",
  "/new-arrivals": "الجديد",
  "/categories": "الأقسام",
  "/stores": "المتاجر",
};

const TABS = [
  { id: "ticker", label: "شريط الأخبار", icon: Megaphone },
  { id: "sections", label: "أقسام الرئيسية", icon: LayoutGrid },
  { id: "texts", label: "نصوص الصفحات", icon: Type },
  { id: "seo", label: "SEO", icon: Search },
  { id: "appearance", label: "المظهر والألوان", icon: Palette },
  { id: "footer", label: "الفوتر", icon: PanelBottom },
];

const MIGRATION_SQL = `create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
create policy "site_content_public_read" on public.site_content for select using (true);
create policy "site_content_admin_write" on public.site_content for insert with check (public.has_role(auth.uid(), 'admin'));
create policy "site_content_admin_update" on public.site_content for update using (public.has_role(auth.uid(), 'admin'));
create policy "site_content_admin_delete" on public.site_content for delete using (public.has_role(auth.uid(), 'admin'));`;

const SiteContentCenter = () => {
  const { save } = useSiteContentAdmin();
  const [tab, setTab] = useState("ticker");
  const [tableState, setTableState] = useState<"checking" | "ok" | "missing">("checking");
  const [saving, setSaving] = useState(false);

  // فحص وجود الجدول
  useEffect(() => {
    supabase.from("site_content" as any).select("key").limit(1)
      .then(({ error }) => setTableState(error ? "missing" : "ok"));
  }, []);

  // حالات كل كتلة
  const [ticker, setTicker] = useState<TickerContent>(DEFAULT_TICKER);
  const [sections, setSections] = useState<HomeSectionsContent>(DEFAULT_HOME_SECTIONS);
  const [texts, setTexts] = useState<PageTextsContent>(DEFAULT_PAGE_TEXTS);
  const [seo, setSeo] = useState<SeoContent>(DEFAULT_SEO);
  const [appearance, setAppearance] = useState<AppearanceContent>(DEFAULT_APPEARANCE);
  const [footer, setFooter] = useState<FooterContent>(DEFAULT_FOOTER);

  // تحميل القيم الحالية
  useEffect(() => {
    if (tableState !== "ok") return;
    supabase.from("site_content" as any).select("key,value").then(({ data }) => {
      const map: Record<string, any> = {};
      (data as any[] ?? []).forEach((r) => { map[r.key] = r.value; });
      if (map.news_ticker) setTicker({ ...DEFAULT_TICKER, ...map.news_ticker });
      if (map.home_sections) setSections({ ...DEFAULT_HOME_SECTIONS, ...map.home_sections });
      if (map.page_texts) setTexts({ ...DEFAULT_PAGE_TEXTS, ...map.page_texts });
      if (map.seo) setSeo({ ...DEFAULT_SEO, ...map.seo });
      if (map.appearance) setAppearance({ ...DEFAULT_APPEARANCE, ...map.appearance });
      if (map.footer) setFooter({ ...DEFAULT_FOOTER, ...map.footer });
    });
  }, [tableState]);

  const persist = async (key: string, value: any, label: string) => {
    setSaving(true);
    const err = await save(key, value);
    setSaving(false);
    if (err) toast.error(`فشل حفظ ${label}: ${err.message}`);
    else toast.success(`تم حفظ ${label} — ظاهر فوراً في الموقع`);
  };

  if (tableState === "checking") {
    return <Card className="p-10 text-center text-muted-foreground">جاري فحص قاعدة البيانات...</Card>;
  }

  if (tableState === "missing") {
    return (
      <Card className="p-6 space-y-4 border-amber-500/40">
        <div className="flex items-center gap-3">
          <Database className="h-8 w-8 text-amber-400" />
          <div>
            <h3 className="font-bold text-lg">خطوة واحدة لتفعيل إدارة المحتوى</h3>
            <p className="text-sm text-muted-foreground">جدول site_content غير موجود بعد — نفّذ هذا SQL مرة واحدة في لوحة Supabase ثم حدّث الصفحة</p>
          </div>
        </div>
        <ol className="text-sm space-y-1.5 list-decimal list-inside text-muted-foreground">
          <li>افتح <a href="https://supabase.com/dashboard/project/tuvekruxhyntaxxsivyv/sql/new" target="_blank" rel="noreferrer" className="text-primary underline inline-flex items-center gap-1">محرر SQL في Supabase <ExternalLink className="h-3 w-3" /></a></li>
          <li>الصق الكود التالي واضغط Run</li>
          <li>عُد لهذه الصفحة وحدّثها</li>
        </ol>
        <div className="relative">
          <pre className="rounded-xl bg-slate-950 text-slate-200 text-xs p-4 overflow-x-auto whitespace-pre-wrap" dir="ltr">{MIGRATION_SQL}</pre>
          <Button
            size="sm"
            variant="gold"
            className="absolute top-2 end-2"
            onClick={() => { navigator.clipboard.writeText(MIGRATION_SQL); toast.success("تم النسخ"); }}
          >
            <Copy className="h-3.5 w-3.5 me-1" /> نسخ
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* تبويبات داخلية */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              tab === t.id ? "bg-gradient-to-l from-emerald-600 to-emerald-500 text-white shadow-md" : "border border-border bg-card/60 hover:border-emerald-400/60"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══ شريط الأخبار ═══ */}
      {tab === "ticker" && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">شريط الأخبار المتحرك</h3>
              <p className="text-xs text-muted-foreground">شريط متحرك أعلى الصفحة الرئيسية — إعلانات وعروض وتنبيهات</p>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">مفعّل</Label>
              <Switch checked={ticker.enabled} onCheckedChange={(v) => setTicker({ ...ticker, enabled: v })} />
            </div>
          </div>

          <div className="space-y-2">
            {ticker.items.map((item, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={item}
                  onChange={(e) => setTicker({ ...ticker, items: ticker.items.map((x, xi) => (xi === i ? e.target.value : x)) })}
                  placeholder={`الإعلان ${i + 1}`}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="shrink-0 text-destructive"
                  onClick={() => setTicker({ ...ticker, items: ticker.items.filter((_, xi) => xi !== i) })}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setTicker({ ...ticker, items: [...ticker.items, ""] })}>
              <Plus className="h-4 w-4 me-1" /> إضافة إعلان
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <Label className="text-sm shrink-0">سرعة الحركة (ثوانٍ للدورة)</Label>
            <Input
              type="number"
              className="w-24"
              value={ticker.speed}
              onChange={(e) => setTicker({ ...ticker, speed: Number(e.target.value) || 30 })}
            />
          </div>

          <Button variant="hero" disabled={saving} onClick={() => persist("news_ticker", ticker, "شريط الأخبار")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}

      {/* ═══ أقسام الرئيسية ═══ */}
      {tab === "sections" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">التحكم بأقسام الصفحة الرئيسية</h3>
            <p className="text-xs text-muted-foreground">رتّب الأقسام وأخفِ ما لا تريده — يتطبق فوراً على الصفحة الرئيسية</p>
          </div>
          <div className="space-y-2">
            {sections.order.map((key, i) => {
              const hidden = sections.hidden.includes(key);
              return (
                <div key={key} className={`flex items-center gap-2 rounded-xl border p-3 transition ${hidden ? "border-border/50 opacity-50" : "border-border bg-card"}`}>
                  <span className="font-bold text-sm flex-1">{SECTION_LABELS[key]}</span>
                  <Button
                    size="icon" variant="ghost" className="h-8 w-8" disabled={i === 0}
                    onClick={() => {
                      const order = [...sections.order];
                      [order[i - 1], order[i]] = [order[i], order[i - 1]];
                      setSections({ ...sections, order });
                    }}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon" variant="ghost" className="h-8 w-8" disabled={i === sections.order.length - 1}
                    onClick={() => {
                      const order = [...sections.order];
                      [order[i + 1], order[i]] = [order[i], order[i + 1]];
                      setSections({ ...sections, order });
                    }}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon" variant="ghost" className={`h-8 w-8 ${hidden ? "text-muted-foreground" : "text-emerald-400"}`}
                    onClick={() =>
                      setSections({
                        ...sections,
                        hidden: hidden ? sections.hidden.filter((k) => k !== key) : [...sections.hidden, key],
                      })
                    }
                  >
                    {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              );
            })}
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("home_sections", sections, "أقسام الرئيسية")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}

      {/* ═══ نصوص الصفحات ═══ */}
      {tab === "texts" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">نصوص الصفحات الرئيسية</h3>
            <p className="text-xs text-muted-foreground">تحكم بعناوين ونصوص كل صفحة — اترك الحقل فارغاً لاستخدام النص الافتراضي</p>
          </div>
          <div className="space-y-4">
            {Object.keys(PAGE_LABELS).map((path) => (
              <div key={path} className="rounded-xl border border-border p-4 space-y-3">
                <div className="font-bold text-sm text-emerald-400">{PAGE_LABELS[path]} <span className="text-xs text-muted-foreground font-normal" dir="ltr">{path}</span></div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <Label className="text-xs">العنوان الرئيسي</Label>
                    <Input
                      value={texts[path]?.title ?? ""}
                      onChange={(e) => setTexts({ ...texts, [path]: { ...texts[path], title: e.target.value, subtitle: texts[path]?.subtitle ?? "" } })}
                      placeholder="افتراضي"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">النص الفرعي</Label>
                    <Input
                      value={texts[path]?.subtitle ?? ""}
                      onChange={(e) => setTexts({ ...texts, [path]: { title: texts[path]?.title ?? "", subtitle: e.target.value } })}
                      placeholder="افتراضي"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("page_texts", texts, "نصوص الصفحات")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}

      {/* ═══ SEO ═══ */}
      {tab === "seo" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">تحسين محركات البحث (SEO)</h3>
            <p className="text-xs text-muted-foreground">عنوان الموقع ووصفه في نتائج البحث ومشاركات التواصل</p>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">عنوان الموقع</Label>
              <Input value={seo.title} onChange={(e) => setSeo({ ...seo, title: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">الوصف</Label>
              <Textarea rows={3} value={seo.description} onChange={(e) => setSeo({ ...seo, description: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">الكلمات المفتاحية (مفصولة بفواصل)</Label>
              <Input value={seo.keywords} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} placeholder="مول, تسوق, يمن, متاجر" dir="rtl" />
            </div>
            <div>
              <Label className="text-xs">صورة المشاركة (OG Image) — رابط</Label>
              <Input value={seo.ogImage} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} placeholder="https://..." dir="ltr" />
            </div>
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("seo", seo, "إعدادات SEO")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}

      {/* ═══ المظهر ═══ */}
      {tab === "appearance" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">المظهر والألوان</h3>
            <p className="text-xs text-muted-foreground">هوية الموقع اللونية — تتطبق فوراً على الوضع الفاتح</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              ["primaryNavy", "اللون الأساسي (الكحلي)"],
              ["goldAccent", "اللون الثانوي (الذهبي)"],
              ["buyOrange", "زر الشراء (البرتقالي)"],
              ["background", "خلفية الموقع"],
            ] as const).map(([key, label]) => (
              <div key={key} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <input
                  type="color"
                  value={appearance[key]}
                  onChange={(e) => setAppearance({ ...appearance, [key]: e.target.value })}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-border"
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{label}</div>
                  <div className="text-xs text-muted-foreground font-mono" dir="ltr">{appearance[key]}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="hero" disabled={saving} onClick={() => persist("appearance", appearance, "المظهر")}>
              <Save className="h-4 w-4 me-1" /> حفظ ونشر
            </Button>
            <Button variant="outline" onClick={() => setAppearance(DEFAULT_APPEARANCE)}>استعادة الافتراضي</Button>
          </div>
        </Card>
      )}

      {/* ═══ الفوتر ═══ */}
      {tab === "footer" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">محتوى الفوتر</h3>
            <p className="text-xs text-muted-foreground">نص التعريف وبيانات التواصل أسفل الموقع</p>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">نص التعريف عن المول</Label>
              <Textarea rows={3} value={footer.about} onChange={(e) => setFooter({ ...footer, about: e.target.value })} placeholder="اتركه فارغاً للنص الافتراضي" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs">بريد الدعم</Label>
                <Input value={footer.email} onChange={(e) => setFooter({ ...footer, email: e.target.value })} dir="ltr" />
              </div>
              <div>
                <Label className="text-xs">هاتف التواصل</Label>
                <Input value={footer.phone} onChange={(e) => setFooter({ ...footer, phone: e.target.value })} dir="ltr" placeholder="+967 ..." />
              </div>
            </div>
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("footer", footer, "الفوتر")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}
    </div>
  );
};

export default SiteContentCenter;
