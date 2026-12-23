import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Megaphone, LayoutGrid, Type, Search, Palette, PanelBottom, Plus, Trash2,
  ArrowUp, ArrowDown, Save, Eye, EyeOff, Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  useSiteContent, useSiteContentAdmin,
  DEFAULT_TICKER, DEFAULT_HOME_SECTIONS, DEFAULT_PAGE_TEXTS,
  DEFAULT_SEO, DEFAULT_APPEARANCE, DEFAULT_FOOTER, DEFAULT_AI,
  type TickerContent, type HomeSectionsContent, type PageTextsContent,
  type SeoContent, type AppearanceContent, type FooterContent, type AiContent,
  type HomeSectionKey,
} from "@/hooks/useSiteContent";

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

const FONT_OPTIONS = [
  { id: "Tajawal", label: "Tajawal — الحالي" },
  { id: "Cairo", label: "Cairo" },
  { id: "Almarai", label: "Almarai" },
  { id: "Rubik", label: "Rubik" },
  { id: "IBM Plex Sans Arabic", label: "IBM Plex Arabic" },
  { id: "Changa", label: "Changa" },
];

const TABS = [
  { id: "ticker", label: "شريط الأخبار", icon: Megaphone },
  { id: "sections", label: "أقسام الرئيسية", icon: LayoutGrid },
  { id: "texts", label: "نصوص الصفحات", icon: Type },
  { id: "seo", label: "SEO", icon: Search },
  { id: "appearance", label: "المظهر والخطوط", icon: Palette },
  { id: "footer", label: "الفوتر", icon: PanelBottom },
  { id: "ai", label: "الذكاء الاصطناعي", icon: Sparkles },
];

/** مزامنة القيمة المحفوظة مع الحالة المحلية مرة واحدة عند التحميل */
function useSynced<T>(stored: T, ready: boolean) {
  const [local, setLocal] = useState<T>(stored);
  const synced = useRef(false);
  useEffect(() => {
    if (ready && !synced.current) {
      synced.current = true;
      setLocal(stored);
    }
  }, [ready, stored]);
  return [local, setLocal] as const;
}

const SiteContentCenter = () => {
  const { save, ready } = useSiteContentAdmin();
  const [tab, setTab] = useState("ticker");
  const [saving, setSaving] = useState(false);

  const storedTicker = useSiteContent<TickerContent>("news_ticker", DEFAULT_TICKER);
  const storedSections = useSiteContent<HomeSectionsContent>("home_sections", DEFAULT_HOME_SECTIONS);
  const storedTexts = useSiteContent<PageTextsContent>("page_texts", DEFAULT_PAGE_TEXTS);
  const storedSeo = useSiteContent<SeoContent>("seo", DEFAULT_SEO);
  const storedAppearance = useSiteContent<AppearanceContent>("appearance", DEFAULT_APPEARANCE);
  const storedFooter = useSiteContent<FooterContent>("footer", DEFAULT_FOOTER);
  const storedAi = useSiteContent<AiContent>("ai_assistant", DEFAULT_AI);

  const [ticker, setTicker] = useSynced(storedTicker, ready);
  const [sections, setSections] = useSynced(storedSections, ready);
  const [texts, setTexts] = useSynced(storedTexts, ready);
  const [seo, setSeo] = useSynced(storedSeo, ready);
  const [appearance, setAppearance] = useSynced(storedAppearance, ready);
  const [footer, setFooter] = useSynced(storedFooter, ready);
  const [ai, setAi] = useSynced(storedAi, ready);

  const persist = async (key: string, value: any, label: string) => {
    setSaving(true);
    const err = await save(key, value);
    setSaving(false);
    if (err) toast.error(`فشل حفظ ${label}`);
    else toast.success(`تم حفظ ${label} — ظاهر فوراً في الموقع`);
  };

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
                <div className="font-bold text-sm text-emerald-400">{PAGE_LABELS[path]}</div>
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
              <Input value={seo.keywords} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} placeholder="مول, تسوق, متاجر" dir="rtl" />
            </div>
            <div>
              <Label className="text-xs">صورة المشاركة — رابط</Label>
              <Input value={seo.ogImage} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} placeholder="https://..." dir="ltr" />
            </div>
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("seo", seo, "إعدادات SEO")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}

      {/* ═══ المظهر والخطوط ═══ */}
      {tab === "appearance" && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-bold text-lg">المظهر والألوان والخطوط</h3>
            <p className="text-xs text-muted-foreground">هوية الموقع البصرية — تتطبق فوراً على كل الصفحات</p>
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

          <div>
            <Label className="text-xs">خط الموقع العربي</Label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FONT_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setAppearance({ ...appearance, fontFamily: f.id })}
                  className={`rounded-xl border p-3 text-sm font-semibold transition ${
                    appearance.fontFamily === f.id
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : "border-border hover:border-emerald-400/50"
                  }`}
                  style={{ fontFamily: `'${f.id}', sans-serif` }}
                >
                  {f.label}
                </button>
              ))}
            </div>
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

      {/* ═══ الذكاء الاصطناعي ═══ */}
      {tab === "ai" && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">مساعد الجني الذكي</h3>
              <p className="text-xs text-muted-foreground">التحكم الكامل بمساعد الذكاء الاصطناعي الظاهر للزوار</p>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">مفعّل</Label>
              <Switch checked={ai.enabled} onCheckedChange={(v) => setAi({ ...ai, enabled: v })} />
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">اسم المساعد</Label>
              <Input value={ai.name} onChange={(e) => setAi({ ...ai, name: e.target.value })} placeholder="جني" />
            </div>
            <div>
              <Label className="text-xs">رسالة الترحيب الأولى</Label>
              <Textarea rows={3} value={ai.greeting} onChange={(e) => setAi({ ...ai, greeting: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">شخصية المساعد وتعليماته</Label>
              <Textarea
                rows={4}
                value={ai.instructions}
                onChange={(e) => setAi({ ...ai, instructions: e.target.value })}
                placeholder="مثال: كن ودوداً ومختصراً، ركّز على عروض اليوم، تحدث باللهجة اليمنية..."
              />
              <p className="mt-1 text-[11px] text-muted-foreground">تُمرَّر للمساعد في كل محادثة — تحكم بأسلوبه وما يروّج له</p>
            </div>
            <div>
              <Label className="text-xs">اقتراحات سريعة تظهر للزائر (كل اقتراح في سطر)</Label>
              <Textarea
                rows={3}
                value={ai.suggestions.join("\n")}
                onChange={(e) => setAi({ ...ai, suggestions: e.target.value.split("\n") })}
                placeholder={"ما هي أفضل العروض اليوم؟\nساعدني في إيجاد هدية\nتتبع طلبي"}
              />
            </div>
          </div>
          <Button variant="hero" disabled={saving} onClick={() => persist("ai_assistant", { ...ai, suggestions: ai.suggestions.map((x) => x.trim()).filter(Boolean) }, "إعدادات الذكاء الاصطناعي")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
        </Card>
      )}
    </div>
  );
};

export default SiteContentCenter;
