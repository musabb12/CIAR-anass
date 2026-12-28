import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Megaphone, LayoutGrid, Type, Search, Palette, PanelBottom, Plus, Trash2,
  ArrowUp, ArrowDown, Save, Eye, EyeOff,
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
  DEFAULT_SEO, DEFAULT_APPEARANCE, DEFAULT_FOOTER, DEFAULT_PAGE_HEADERS,
  type TickerContent, type HomeSectionsContent, type PageTextsContent,
  type SeoContent, type AppearanceContent, type FooterContent,
  type HomeSectionKey, type PageHeadersContent,
} from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Images, Upload, Loader2, Film } from "lucide-react";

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
  { id: "headers", label: "خلفيات الصفحات", icon: Images },
  { id: "footer", label: "الفوتر", icon: PanelBottom },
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
  const storedHeaders = useSiteContent<PageHeadersContent>("page_headers", DEFAULT_PAGE_HEADERS);

  const [ticker, setTicker] = useSynced(storedTicker, ready);
  const [sections, setSections] = useSynced(storedSections, ready);
  const [texts, setTexts] = useSynced(storedTexts, ready);
  const [seo, setSeo] = useSynced(storedSeo, ready);
  const [appearance, setAppearance] = useSynced(storedAppearance, ready);
  const [footer, setFooter] = useSynced(storedFooter, ready);
  const [headers, setHeaders] = useSynced(storedHeaders, ready);
  const { user } = useAuth();
  const [uploading, setUploading] = useState<string | null>(null);

  const uploadFile = async (file: File, kind: "image" | "video"): Promise<string | null> => {
    if (!user) return null;
    const maxMb = kind === "video" ? 80 : 6;
    if (file.size > maxMb * 1024 * 1024) {
      toast.error(`الحجم أكبر من ${maxMb}MB`);
      return null;
    }
    const ext = file.name.split(".").pop() ?? (kind === "video" ? "mp4" : "jpg");
    const path = `${user.id}/cms/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("store-media").upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) { toast.error("فشل الرفع: " + error.message); return null; }
    return supabase.storage.from("store-media").getPublicUrl(path).data.publicUrl;
  };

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


      {/* ═══ خلفيات الصفحات ═══ */}
      {tab === "headers" && (
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-bold text-lg">خلفيات ترويسات الصفحات</h3>
            <p className="text-xs text-muted-foreground">صور تتناوب بتلاشٍ ناعم خلف ترويسة كل صفحة — وفيديو حلقي لصفحة العروض</p>
          </div>

          {/* صفحات الصور */}
          {(["/shop", "/categories", "/new-arrivals"] as const).map((path) => {
            const names: Record<string, string> = { "/shop": "المول", "/categories": "الأقسام", "/new-arrivals": "الجديد" };
            const conf = headers[path] ?? { images: [], enabled: true };
            const setConf = (next: typeof conf) => setHeaders({ ...headers, [path]: next });
            return (
              <div key={path} className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-emerald-400">صفحة {names[path]}</h4>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">مفعّلة</Label>
                    <Switch checked={conf.enabled} onCheckedChange={(v) => setConf({ ...conf, enabled: v })} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {(conf.images ?? []).map((img, i) => (
                    <div key={i} className="group relative aspect-video overflow-hidden rounded-lg border border-border">
                      <img src={img} className="h-full w-full object-cover" alt="" />
                      <button
                        onClick={() => setConf({ ...conf, images: conf.images.filter((_, xi) => xi !== i) })}
                        className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </button>
                    </div>
                  ))}
                  {(conf.images ?? []).length < 5 && (
                    <label className={`flex aspect-video cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border transition hover:border-emerald-400/60 ${uploading === path ? "opacity-50" : ""}`}>
                      {uploading === path ? <Loader2 className="h-5 w-5 animate-spin text-emerald-400" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading !== null}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (!f) return;
                          setUploading(path);
                          const url = await uploadFile(f, "image");
                          setUploading(null);
                          if (url) setConf({ ...conf, images: [...(conf.images ?? []), url] });
                        }}
                      />
                    </label>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="أو الصق رابط صورة واضغط إضافة"
                    dir="ltr"
                    id={`img-url-${path}`}
                    className="h-9 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={(conf.images ?? []).length >= 5}
                    onClick={() => {
                      const el = document.getElementById(`img-url-${path}`) as HTMLInputElement;
                      const v = el.value.trim();
                      if (!v) return;
                      setConf({ ...conf, images: [...(conf.images ?? []), v] });
                      el.value = "";
                    }}
                  >
                    <Plus className="h-3.5 w-3.5 me-1" /> إضافة
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">{(conf.images ?? []).length}/5 صور — يُفضّل 3-5 صور أفقية عالية الجودة</p>
              </div>
            );
          })}

          {/* فيديو صفحة العروض */}
          {(() => {
            const conf = headers["/deals"] ?? { images: [], enabled: true, video: "" };
            const setConf = (next: typeof conf) => setHeaders({ ...headers, "/deals": next });
            return (
              <div className="rounded-xl border border-[#F97316]/30 bg-[#F97316]/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="flex items-center gap-2 font-bold text-sm text-[#FB923C]"><Film className="h-4 w-4" /> فيديو صفحة العروض</h4>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">مفعّل</Label>
                    <Switch checked={conf.enabled} onCheckedChange={(v) => setConf({ ...conf, enabled: v })} />
                  </div>
                </div>
                {conf.video ? (
                  <div className="relative overflow-hidden rounded-xl border border-border">
                    <video src={conf.video} className="aspect-video w-full object-cover" autoPlay muted loop playsInline />
                    <button
                      onClick={() => setConf({ ...conf, video: "" })}
                      className="absolute end-2 top-2 rounded-full bg-black/70 p-2 text-red-400 transition hover:bg-black"
                      title="إزالة الفيديو"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">لا فيديو — ستظهر صور الخلفية بدلاً منه</p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <label className={`flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-[#F97316] to-[#EA580C] px-4 py-2 text-sm font-bold text-white shadow transition hover:opacity-90 ${uploading === "deals-video" ? "opacity-50" : ""}`}>
                    {uploading === "deals-video" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {uploading === "deals-video" ? "جاري الرفع..." : "رفع فيديو جديد"}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={uploading !== null}
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        setUploading("deals-video");
                        const url = await uploadFile(f, "video");
                        setUploading(null);
                        if (url) { setConf({ ...conf, video: url }); toast.success("تم رفع الفيديو"); }
                      }}
                    />
                  </label>
                  <Input
                    placeholder="أو الصق رابط فيديو mp4"
                    dir="ltr"
                    defaultValue=""
                    className="h-9 max-w-xs text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const v = (e.target as HTMLInputElement).value.trim();
                        if (v) { setConf({ ...conf, video: v }); (e.target as HTMLInputElement).value = ""; }
                      }
                    }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">يُشغَّل حلقياً بصمت خلف الترويسة — يقبل أي مدة وحتى 80MB، ويُفضّل mp4 أفقي</p>
              </div>
            );
          })()}

          <Button variant="hero" disabled={saving} onClick={() => persist("page_headers", headers, "خلفيات الصفحات")}>
            <Save className="h-4 w-4 me-1" /> حفظ ونشر
          </Button>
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
