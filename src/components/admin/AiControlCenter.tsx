import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Bot, MessageSquare, Heart, SearchCode, Sparkles, Package, Shield,
  Save, Loader2, BarChart3, Send, TrendingUp, ShoppingCart, AlertTriangle,
  Store as StoreIcon, RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import {
  useSiteContent, useSiteContentAdmin, DEFAULT_AI,
  type AiContent, type AiFeatures,
} from "@/hooks/useSiteContent";
import { formatYER } from "@/lib/format";

/* ───── بطاقة ميزة قابلة للتفعيل ───── */
const FeatureCard = ({ icon: Icon, title, description, enabled, onChange }: {
  icon: any; title: string; description: string; enabled: boolean; onChange: (v: boolean) => void;
}) => (
  <div className={`rounded-2xl border p-4 transition ${enabled ? "border-emerald-500/30 bg-emerald-500/5" : "border-border bg-card/50 opacity-75"}`}>
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${enabled ? "bg-emerald-500/15 text-emerald-400" : "bg-secondary text-muted-foreground"}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </div>
      <Switch checked={enabled} onCheckedChange={onChange} />
    </div>
  </div>
);

const AiControlCenter = () => {
  const { save, ready } = useSiteContentAdmin();
  const storedAi = useSiteContent<AiContent>("ai_assistant", DEFAULT_AI);
  const [ai, setAi] = useState<AiContent>({ ...DEFAULT_AI, features: { ...DEFAULT_AI.features } });
  const synced = useRef(false);
  useEffect(() => {
    if (ready && !synced.current) {
      synced.current = true;
      setAi({ ...DEFAULT_AI, ...storedAi, features: { ...DEFAULT_AI.features, ...(storedAi.features ?? {}) } });
    }
  }, [ready, storedAi]);

  const [saving, setSaving] = useState(false);

  /* ───── لوحة الرؤى — بيانات حية ───── */
  const [insLoading, setInsLoading] = useState(true);
  const [insights, setInsights] = useState({ revenue: 0, orders: 0, stores: 0, lowStock: 0, fraud: 0, avgOrder: 0 });

  /* ───── تنبؤ المخزون ───── */
  const [inventory, setInventory] = useState<any[]>([]);

  /* ───── مراقبة الاحتيال ───── */
  const [fraudAlerts, setFraudAlerts] = useState<any[]>([]);

  /* ───── اختبار المساعد ───── */
  const [testMsg, setTestMsg] = useState("");
  const [testReply, setTestReply] = useState("");
  const [testLoading, setTestLoading] = useState(false);

  const loadPanels = async () => {
    setInsLoading(true);
    try {
      const [ordersRes, storesRes, lowStockRes, fraudCountRes, invRes, fraudRes] = await Promise.all([
        supabase.from("orders").select("total", { count: "exact" }).neq("status", "cancelled"),
        supabase.from("stores").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }).lte("stock", 5),
        supabase.from("fraud_signals").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id, name, stock, sales_count, price").lte("stock", 15).order("stock", { ascending: true }).limit(8),
        supabase.from("fraud_signals").select("*").order("created_at", { ascending: false }).limit(8),
      ]);

      const orders = (ordersRes.data as any[]) ?? [];
      const revenue = orders.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
      setInsights({
        revenue,
        orders: ordersRes.count ?? orders.length,
        stores: storesRes.count ?? 0,
        lowStock: lowStockRes.count ?? 0,
        fraud: fraudCountRes.count ?? 0,
        avgOrder: orders.length ? Math.round(revenue / orders.length) : 0,
      });
      setInventory((invRes.data as any[]) ?? []);
      setFraudAlerts((fraudRes.data as any[]) ?? []);
    } catch {
      // اللوحات صامتة عند الخطأ
    } finally {
      setInsLoading(false);
    }
  };

  useEffect(() => { loadPanels(); }, []);

  const updateFeature = (key: keyof AiFeatures, v: boolean) =>
    setAi((p) => ({ ...p, features: { ...p.features, [key]: v } }));

  const persist = async () => {
    setSaving(true);
    const err = await save("ai_assistant", { ...ai, suggestions: ai.suggestions.map((x) => x.trim()).filter(Boolean) });
    setSaving(false);
    if (err) toast.error("فشل الحفظ");
    else toast.success("تم حفظ إعدادات الذكاء الاصطناعي — ظاهرة فوراً");
  };

  /* اختبار حي لنفس محرك الجني */
  const runTest = async () => {
    if (!testMsg.trim() || testLoading) return;
    setTestLoading(true);
    setTestReply("");
    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/genie-assistant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            ...(ai.instructions?.trim() ? [{ role: "system", content: ai.instructions.trim() }] : []),
            { role: "user", content: testMsg },
          ],
          context: null,
        }),
      });
      if (!resp.ok || !resp.body) throw new Error("fail");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", text = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const delta = JSON.parse(json).choices?.[0]?.delta?.content;
            if (delta) { text += delta; setTestReply(text); }
          } catch { buffer = line + "\n" + buffer; break; }
        }
      }
    } catch {
      setTestReply("تعذّر الوصول للمحرك — تحقق من نشر دالة genie-assistant");
    } finally {
      setTestLoading(false);
    }
  };

  const tips: string[] = [];
  if (insights.lowStock > 0) tips.push(`لديك ${insights.lowStock} منتج بمخزون حرج — راجع لوحة تنبؤ المخزون واطلب من البائعين التزويد`);
  if (insights.fraud > 0) tips.push(`${insights.fraud} إشارة احتيال مسجلة — راجع لوحة مراقبة الاحتيال دورياً`);
  if (insights.orders > 10 && insights.avgOrder < 3000) tips.push("متوسط قيمة الطلب منخفض — فعّل عروض الشحن المجاني فوق مبلغ معين لرفعه");
  if (!ai.features.chat) tips.push("الدردشة الذكية معطلة — الزوار لا يستطيعون سؤال المساعد حالياً");

  return (
    <div className="space-y-6">
      {/* الترويسة */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Bot className="h-6 w-6 text-emerald-400" /> مركز الذكاء الاصطناعي
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">رؤى ذكية، تنبؤ المخزون، مراقبة الاحتيال، وإعدادات المساعد — كلها ببيانات حية</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadPanels}><RefreshCw className="h-3.5 w-3.5 me-1" /> تحديث البيانات</Button>
          <Badge variant="outline" className={`gap-1.5 px-3 py-1.5 ${ai.enabled ? "border-emerald-500/30 text-emerald-400" : "border-amber-500/30 text-amber-400"}`}>
            {ai.enabled ? "المساعد ظاهر للزوار" : "المساعد مخفي"}
          </Badge>
        </div>
      </div>

      {/* ═══ رؤى ذكية للإدارة ═══ */}
      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-emerald-400" />
          <h3 className="font-bold">رؤى ذكية للإدارة</h3>
        </div>
        {insLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-emerald-400" /></div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { icon: TrendingUp, label: "إجمالي المبيعات", value: formatYER(insights.revenue), hint: `${insights.orders} طلب غير ملغي`, tone: "border-emerald-500/25 bg-emerald-500/5" },
                { icon: ShoppingCart, label: "متوسط قيمة الطلب", value: formatYER(insights.avgOrder), hint: "مؤشر جودة المبيعات", tone: "border-sky-500/25 bg-sky-500/5" },
                { icon: Package, label: "مخزون حرج", value: String(insights.lowStock), hint: "منتجات بمخزون ≤ 5", tone: insights.lowStock ? "border-amber-500/25 bg-amber-500/5" : "border-emerald-500/25 bg-emerald-500/5" },
                { icon: Shield, label: "إشارات الاحتيال", value: String(insights.fraud), hint: "تحتاج مراجعة دورية", tone: insights.fraud ? "border-red-500/25 bg-red-500/5" : "border-emerald-500/25 bg-emerald-500/5" },
              ].map((c) => (
                <div key={c.label} className={`rounded-xl border p-4 ${c.tone}`}>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><c.icon className="h-3.5 w-3.5" />{c.label}</div>
                  <div className="mt-1.5 text-xl font-black">{c.value}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{c.hint}</div>
                </div>
              ))}
            </div>
            {tips.length > 0 && (
              <ul className="mt-4 space-y-2">
                {tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    {tip}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Card>

      {/* ═══ مفاتيح الميزات الست ═══ */}
      <div className="grid gap-3 lg:grid-cols-2">
        <FeatureCard icon={MessageSquare} title="الدردشة الآلية الذكية" description="مساعد الجني في الموقع — رد فوري على استفسارات الزوار" enabled={ai.features.chat} onChange={(v) => updateFeature("chat", v)} />
        <FeatureCard icon={Heart} title="تحليل المشاعر" description="تحليل رسائل التواصل لقياس رضا العملاء وأولوية الرد" enabled={ai.features.sentiment} onChange={(v) => updateFeature("sentiment", v)} />
        <FeatureCard icon={SearchCode} title="اقتراحات SEO" description="اقتراح عناوين ووصف وكلمات مفتاحية لتحسين الظهور في البحث" enabled={ai.features.seo} onChange={(v) => updateFeature("seo", v)} />
        <FeatureCard icon={Sparkles} title="توصيات المنتجات" description="توصيات ذكية للزوار بناءً على سلوك التصفح والشراء" enabled={ai.features.recommendations} onChange={(v) => updateFeature("recommendations", v)} />
        <FeatureCard icon={Package} title="إدارة المخزون الذكية" description="التنبؤ بالطلب وتنبيهات النفاد قبل حدوثها" enabled={ai.features.inventory} onChange={(v) => updateFeature("inventory", v)} />
        <FeatureCard icon={Shield} title="اكتشاف الاحتيال" description="تحليل المعاملات واكتشاف الأنماط المشبوهة تلقائياً" enabled={ai.features.fraud} onChange={(v) => updateFeature("fraud", v)} />
      </div>

      {/* ═══ لوحتا المخزون والاحتيال ═══ */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold"><Package className="h-4 w-4 text-emerald-400" /> تنبؤ المخزون</h3>
            <Badge variant="outline">{inventory.filter((p) => p.stock <= 5).length} حرج</Badge>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto pe-1">
            {inventory.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">المخزون بحالة ممتازة — لا تنبيهات</p>
            ) : inventory.map((p) => {
              const critical = p.stock <= 5;
              const rec = p.stock === 0
                ? "نفذ تماماً — أوقف الإعلانات عليه وزوّده فوراً"
                : p.sales_count > 10
                  ? `مبيعاته مرتفعة (${p.sales_count}) — سينفذ خلال أيام، زوّد بكمية كبيرة`
                  : "مخزون منخفض — راقبه أو زوّده عند الحاجة";
              return (
                <div key={p.id} className="rounded-xl border border-border/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <Badge variant={critical ? "destructive" : "secondary"} className="shrink-0">
                      {p.stock === 0 ? "نفذ" : critical ? "حرج" : "منخفض"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">مخزون {p.stock} · مبيعات {p.sales_count ?? 0} · {formatYER(p.price)}</p>
                  <p className="mt-1 flex items-start gap-1 text-xs text-foreground/80"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />{rec}</p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold"><Shield className="h-4 w-4 text-emerald-400" /> مراقبة الاحتيال</h3>
            <Badge variant="outline">{fraudAlerts.length} إشارة حديثة</Badge>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto pe-1">
            {fraudAlerts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">لا تنبيهات مشبوهة — المنصة نظيفة</p>
            ) : fraudAlerts.map((f) => (
              <div key={f.id} className="rounded-xl border border-border/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{f.kind}</p>
                  <Badge variant={f.severity === "high" ? "destructive" : "secondary"}>{f.severity}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(f.created_at).toLocaleString("ar")} · {JSON.stringify(f.details ?? {}).slice(0, 90)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ═══ شخصية المساعد ورسائله ═══ */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-bold"><StoreIcon className="h-4 w-4 text-emerald-400" /> هوية المساعد ورسائله</h3>
          <div className="flex items-center gap-2">
            <Label className="text-sm">ظاهر في الموقع</Label>
            <Switch checked={ai.enabled} onCheckedChange={(v) => setAi({ ...ai, enabled: v })} />
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label className="text-xs">اسم المساعد</Label>
            <Input value={ai.name} onChange={(e) => setAi({ ...ai, name: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">اقتراحات سريعة (كل اقتراح بسطر)</Label>
            <Textarea rows={2} value={ai.suggestions.join("\n")} onChange={(e) => setAi({ ...ai, suggestions: e.target.value.split("\n") })} />
          </div>
          <div>
            <Label className="text-xs">رسالة الترحيب (عربي)</Label>
            <Textarea rows={3} value={ai.greeting} onChange={(e) => setAi({ ...ai, greeting: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">رسالة الترحيب (إنجليزي)</Label>
            <Textarea rows={3} value={ai.greetingEn} onChange={(e) => setAi({ ...ai, greetingEn: e.target.value })} dir="ltr" />
          </div>
        </div>
        <div>
          <Label className="text-xs">شخصية المساعد وتعليماته — تُمرَّر له في كل محادثة</Label>
          <Textarea
            rows={4}
            value={ai.instructions}
            onChange={(e) => setAi({ ...ai, instructions: e.target.value })}
            placeholder="مثال: كن ودوداً ومختصراً، ركّز على عروض اليوم، لا تذكر منافسين، شجّع على استخدام المحفظة..."
          />
        </div>
      </Card>

      {/* ═══ اختبار حي ═══ */}
      <Card className="p-5">
        <h3 className="mb-3 flex items-center gap-2 font-bold"><MessageSquare className="h-4 w-4 text-emerald-400" /> اختبار المساعد مباشرة</h3>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={testMsg}
            onChange={(e) => setTestMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runTest()}
            placeholder="اكتب سؤالاً تجريبياً كما سيسأله الزائر..."
          />
          <Button onClick={runTest} disabled={testLoading || !testMsg.trim()} variant="hero" className="shrink-0 gap-2">
            {testLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            إرسال
          </Button>
        </div>
        {testReply && (
          <p className="mt-3 whitespace-pre-wrap rounded-xl bg-secondary/50 p-4 text-sm leading-relaxed">{testReply}</p>
        )}
      </Card>

      <div className="flex justify-end">
        <Button onClick={persist} disabled={saving} variant="hero" className="gap-2 px-8">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          حفظ كل الإعدادات
        </Button>
      </div>
    </div>
  );
};

export default AiControlCenter;
