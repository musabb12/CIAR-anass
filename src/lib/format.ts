import { CURRENCY_META } from "./countries";

export const formatYER = (n: number | string) => {
  const num = typeof n === "string" ? parseFloat(n) : n;
  if (isNaN(num)) return "0";

  // جلب العملة الحالية المخزنة في المتصفح تلقائياً عند إعادة الرندرة
  const savedCode = typeof window !== "undefined" ? localStorage.getItem("ciar-currency") || "YER" : "YER";
  const meta = CURRENCY_META[savedCode] || CURRENCY_META.YER;

  // الحساب اللحظي بناءً على سعر الصرف المعين
  const converted = num * meta.rate;

  return new Intl.NumberFormat("ar", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(converted) + " " + meta.symbol;
};

export const formatDate = (s: string) => {
  try {
    return new Intl.DateTimeFormat("ar-YE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(s));
  } catch { return s; }
};

export const orderStatusLabel: Record<string, string> = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  preparing: "قيد التحضير",
  shipping: "قيد التوصيل",
  delivered: "تم التسليم",
  cancelled: "ملغي",
  returned: "مرتجع",
};

export const orderStatusColor: Record<string, string> = {
  pending: "text-yellow-400 bg-yellow-400/10",
  confirmed: "text-blue-400 bg-blue-400/10",
  preparing: "text-purple-400 bg-purple-400/10",
  shipping: "text-cyan-400 bg-cyan-400/10",
  delivered: "text-green-400 bg-green-400/10",
  cancelled: "text-red-400 bg-red-400/10",
  returned: "text-orange-400 bg-orange-400/10",
};

export const paymentMethodLabel: Record<string, string> = {
  wallet: "المحفظة",
  cod: "الدفع عند الاستلام",
  bank_transfer: "تحويل بنكي",
};
