// ─── CIAR Mall — Countries & currencies directory ───────────────
// ISO-3166 alpha-2 code → Arabic name, flag emoji, currency code.
// Focused on the Middle East & Arab world, plus major world markets.

export interface Country {
  code: string;
  nameAr: string;
  flag: string;
  currency: string;
  region: "mena" | "asia" | "europe" | "americas" | "africa";
}

export const COUNTRIES: Country[] = [
  // ─── الشرق الأوسط والعالم العربي ───
  { code: "YE", nameAr: "اليمن", flag: "🇾🇪", currency: "YER", region: "mena" },
  { code: "SA", nameAr: "السعودية", flag: "🇸🇦", currency: "SAR", region: "mena" },
  { code: "AE", nameAr: "الإمارات", flag: "🇦🇪", currency: "AED", region: "mena" },
  { code: "QA", nameAr: "قطر", flag: "🇶🇦", currency: "QAR", region: "mena" },
  { code: "KW", nameAr: "الكويت", flag: "🇰🇼", currency: "KWD", region: "mena" },
  { code: "BH", nameAr: "البحرين", flag: "🇧🇭", currency: "BHD", region: "mena" },
  { code: "OM", nameAr: "عُمان", flag: "🇴🇲", currency: "OMR", region: "mena" },
  { code: "IQ", nameAr: "العراق", flag: "🇮🇶", currency: "IQD", region: "mena" },
  { code: "JO", nameAr: "الأردن", flag: "🇯🇴", currency: "JOD", region: "mena" },
  { code: "LB", nameAr: "لبنان", flag: "🇱🇧", currency: "LBP", region: "mena" },
  { code: "SY", nameAr: "سوريا", flag: "🇸🇾", currency: "SYP", region: "mena" },
  { code: "PS", nameAr: "فلسطين", flag: "🇵🇸", currency: "ILS", region: "mena" },
  { code: "EG", nameAr: "مصر", flag: "🇪🇬", currency: "EGP", region: "mena" },
  { code: "LY", nameAr: "ليبيا", flag: "🇱🇾", currency: "LYD", region: "mena" },
  { code: "SD", nameAr: "السودان", flag: "🇸🇩", currency: "SDG", region: "mena" },
  { code: "TN", nameAr: "تونس", flag: "🇹🇳", currency: "TND", region: "mena" },
  { code: "DZ", nameAr: "الجزائر", flag: "🇩🇿", currency: "DZD", region: "mena" },
  { code: "MA", nameAr: "المغرب", flag: "🇲🇦", currency: "MAD", region: "mena" },
  { code: "MR", nameAr: "موريتانيا", flag: "🇲🇷", currency: "MRU", region: "mena" },
  { code: "SO", nameAr: "الصومال", flag: "🇸🇴", currency: "SOS", region: "africa" },
  { code: "DJ", nameAr: "جيبوتي", flag: "🇩🇯", currency: "DJF", region: "africa" },
  { code: "KM", nameAr: "جزر القمر", flag: "🇰🇲", currency: "KMF", region: "africa" },
  // ─── آسيا ───
  { code: "TR", nameAr: "تركيا", flag: "🇹🇷", currency: "TRY", region: "asia" },
  { code: "IR", nameAr: "إيران", flag: "🇮🇷", currency: "IRR", region: "asia" },
  { code: "PK", nameAr: "باكستان", flag: "🇵🇰", currency: "PKR", region: "asia" },
  { code: "IN", nameAr: "الهند", flag: "🇮🇳", currency: "INR", region: "asia" },
  { code: "BD", nameAr: "بنغلادش", flag: "🇧🇩", currency: "BDT", region: "asia" },
  { code: "LK", nameAr: "سريلانكا", flag: "🇱🇰", currency: "LKR", region: "asia" },
  { code: "NP", nameAr: "نيبال", flag: "🇳🇵", currency: "NPR", region: "asia" },
  { code: "AF", nameAr: "أفغانستان", flag: "🇦🇫", currency: "AFN", region: "asia" },
  { code: "MY", nameAr: "ماليزيا", flag: "🇲🇾", currency: "MYR", region: "asia" },
  { code: "ID", nameAr: "إندونيسيا", flag: "🇮🇩", currency: "IDR", region: "asia" },
  { code: "CN", nameAr: "الصين", flag: "🇨🇳", currency: "CNY", region: "asia" },
  { code: "JP", nameAr: "اليابان", flag: "🇯🇵", currency: "JPY", region: "asia" },
  { code: "KR", nameAr: "كوريا الجنوبية", flag: "🇰🇷", currency: "KRW", region: "asia" },
  { code: "PH", nameAr: "الفلبين", flag: "🇵🇭", currency: "PHP", region: "asia" },
  { code: "TH", nameAr: "تايلاند", flag: "🇹🇭", currency: "THB", region: "asia" },
  { code: "SG", nameAr: "سنغافورة", flag: "🇸🇬", currency: "SGD", region: "asia" },
  { code: "HK", nameAr: "هونغ كونغ", flag: "🇭🇰", currency: "HKD", region: "asia" },
  { code: "AZ", nameAr: "أذربيجان", flag: "🇦🇿", currency: "AZN", region: "asia" },
  { code: "KZ", nameAr: "كازاخستان", flag: "🇰🇿", currency: "KZT", region: "asia" },
  { code: "UZ", nameAr: "أوزبكستان", flag: "🇺🇿", currency: "UZS", region: "asia" },
  // ─── أوروبا ───
  { code: "GB", nameAr: "بريطانيا", flag: "🇬🇧", currency: "GBP", region: "europe" },
  { code: "FR", nameAr: "فرنسا", flag: "🇫🇷", currency: "EUR", region: "europe" },
  { code: "DE", nameAr: "ألمانيا", flag: "🇩🇪", currency: "EUR", region: "europe" },
  { code: "ES", nameAr: "إسبانيا", flag: "🇪🇸", currency: "EUR", region: "europe" },
  { code: "IT", nameAr: "إيطاليا", flag: "🇮🇹", currency: "EUR", region: "europe" },
  { code: "NL", nameAr: "هولندا", flag: "🇳🇱", currency: "EUR", region: "europe" },
  { code: "BE", nameAr: "بلجيكا", flag: "🇧🇪", currency: "EUR", region: "europe" },
  { code: "AT", nameAr: "النمسا", flag: "🇦🇹", currency: "EUR", region: "europe" },
  { code: "CH", nameAr: "سويسرا", flag: "🇨🇭", currency: "CHF", region: "europe" },
  { code: "SE", nameAr: "السويد", flag: "🇸🇪", currency: "SEK", region: "europe" },
  { code: "NO", nameAr: "النرويج", flag: "🇳🇴", currency: "NOK", region: "europe" },
  { code: "DK", nameAr: "الدنمارك", flag: "🇩🇰", currency: "DKK", region: "europe" },
  { code: "PL", nameAr: "بولندا", flag: "🇵🇱", currency: "PLN", region: "europe" },
  { code: "CZ", nameAr: "التشيك", flag: "🇨🇿", currency: "CZK", region: "europe" },
  { code: "RO", nameAr: "رومانيا", flag: "🇷🇴", currency: "RON", region: "europe" },
  { code: "HU", nameAr: "المجر", flag: "🇭🇺", currency: "HUF", region: "europe" },
  { code: "UA", nameAr: "أوكرانيا", flag: "🇺🇦", currency: "UAH", region: "europe" },
  { code: "RU", nameAr: "روسيا", flag: "🇷🇺", currency: "RUB", region: "europe" },
  // ─── الأمريكيتان ───
  { code: "US", nameAr: "أمريكا", flag: "🇺🇸", currency: "USD", region: "americas" },
  { code: "CA", nameAr: "كندا", flag: "🇨🇦", currency: "CAD", region: "americas" },
  { code: "BR", nameAr: "البرازيل", flag: "🇧🇷", currency: "BRL", region: "americas" },
  { code: "MX", nameAr: "المكسيك", flag: "🇲🇽", currency: "MXN", region: "americas" },
  // ─── أفريقيا ───
  { code: "NG", nameAr: "نيجيريا", flag: "🇳🇬", currency: "NGN", region: "africa" },
  { code: "KE", nameAr: "كينيا", flag: "🇰🇪", currency: "KES", region: "africa" },
  { code: "ET", nameAr: "إثيوبيا", flag: "🇪🇹", currency: "ETB", region: "africa" },
  { code: "ZA", nameAr: "جنوب أفريقيا", flag: "🇿🇦", currency: "ZAR", region: "africa" },
  { code: "GH", nameAr: "غانا", flag: "🇬🇭", currency: "GHS", region: "africa" },
  { code: "SN", nameAr: "السنغال", flag: "🇸🇳", currency: "XOF", region: "africa" },
  // ─── أوقيانوسيا ───
  { code: "AU", nameAr: "أستراليا", flag: "🇦🇺", currency: "AUD", region: "asia" },
];

export const findCountry = (code?: string | null) =>
  COUNTRIES.find((c) => c.code === code) ?? null;

// Currency symbol/decimals metadata keyed by currency code
// rate = units of this currency per 1 YER (approximate, vs ~600 YER/USD)
const USD_PER_YER = 0.00167;
const usd = (perUsd: number, decimals = 2) => ({ rate: usdRate(perUsd), decimals });
const usdRate = (perUsd: number) => USD_PER_YER * perUsd;

export const CURRENCY_META: Record<string, { symbol: string; name: string; rate: number; decimals: number }> = {
  YER: { symbol: "ر.ي", name: "الريال اليمني", rate: 1, decimals: 0 },
  SAR: { symbol: "ر.س", name: "الريال السعودي", ...usd(3.75) },
  AED: { symbol: "د.إ", name: "الدرهم الإماراتي", ...usd(3.67) },
  QAR: { symbol: "ر.ق", name: "الريال القطري", ...usd(3.64) },
  KWD: { symbol: "د.ك", name: "الدينار الكويتي", ...usd(0.31, 3) },
  BHD: { symbol: "د.ب", name: "الدينار البحريني", ...usd(0.38, 3) },
  OMR: { symbol: "ر.ع", name: "الريال العماني", ...usd(0.38, 3) },
  IQD: { symbol: "د.ع", name: "الدينار العراقي", ...usd(1310, 0) },
  JOD: { symbol: "د.أ", name: "الدينار الأردني", ...usd(0.71) },
  LBP: { symbol: "ل.ل", name: "الليرة اللبنانية", ...usd(89500, 0) },
  SYP: { symbol: "ل.س", name: "الليرة السورية", ...usd(13000, 0) },
  ILS: { symbol: "₪", name: "الشيكل", ...usd(3.7) },
  EGP: { symbol: "ج.م", name: "الجنيه المصري", ...usd(48) },
  LYD: { symbol: "د.ل", name: "الدينار الليبي", ...usd(4.85) },
  SDG: { symbol: "ج.س", name: "الجنيه السوداني", ...usd(600, 0) },
  TND: { symbol: "د.ت", name: "الدينار التونسي", ...usd(3.15) },
  DZD: { symbol: "د.ج", name: "الدينار الجزائري", ...usd(135, 0) },
  MAD: { symbol: "د.م", name: "الدرهم المغربي", ...usd(10.1) },
  MRU: { symbol: "أوقية", name: "الأوقية الموريتانية", ...usd(40, 0) },
  SOS: { symbol: "ش.ص", name: "الشلن الصومالي", ...usd(571, 0) },
  DJF: { symbol: "ف.ج", name: "الفرنك الجيبوتي", ...usd(178, 0) },
  KMF: { symbol: "ف.ق", name: "الفرنك القمري", ...usd(460, 0) },
  TRY: { symbol: "₺", name: "الليرة التركية", ...usd(34.5) },
  IRR: { symbol: "ر.إ", name: "الريال الإيراني", ...usd(42000, 0) },
  PKR: { symbol: "₨", name: "الروبية الباكستانية", ...usd(278, 0) },
  INR: { symbol: "₹", name: "الروبية الهندية", ...usd(84) },
  BDT: { symbol: "৳", name: "التaka البنغلادشي", ...usd(120, 0) },
  LKR: { symbol: "රු", name: "الروبية السريلانكية", ...usd(295, 0) },
  NPR: { symbol: "₨", name: "الروبية النيبالية", ...usd(135, 0) },
  AFN: { symbol: "؋", name: "الأفغاني", ...usd(70, 0) },
  MYR: { symbol: "RM", name: "الرينغيت الماليزي", ...usd(4.45) },
  IDR: { symbol: "Rp", name: "الروبية الإندونيسية", ...usd(16200, 0) },
  CNY: { symbol: "¥", name: "اليوان الصيني", ...usd(7.25) },
  JPY: { symbol: "¥", name: "الين الياباني", ...usd(155, 0) },
  KRW: { symbol: "₩", name: "الوون الكوري", ...usd(1380, 0) },
  PHP: { symbol: "₱", name: "البيزو الفلبيني", ...usd(58, 0) },
  THB: { symbol: "฿", name: "الباهت التايلاندي", ...usd(35.5) },
  SGD: { symbol: "S$", name: "الدولار السنغافوري", ...usd(1.34) },
  HKD: { symbol: "HK$", name: "دولار هونغ كونغ", ...usd(7.8) },
  AZN: { symbol: "₼", name: "المنات الأذربيجاني", ...usd(1.7) },
  KZT: { symbol: "₸", name: "التنغي الكازاخي", ...usd(475, 0) },
  UZS: { symbol: "", name: "السوم الأوزبكي", ...usd(12800, 0) },
  GBP: { symbol: "£", name: "الجنيه الإسترليني", ...usd(0.79) },
  EUR: { symbol: "€", name: "اليورو", ...usd(0.93) },
  CHF: { symbol: "CHF", name: "الفرنك السويسري", ...usd(0.89) },
  SEK: { symbol: "kr", name: "الكرونا السويدية", ...usd(10.6) },
  NOK: { symbol: "kr", name: "الكرونة النرويجية", ...usd(10.8) },
  DKK: { symbol: "kr", name: "الكرونة الدنماركية", ...usd(6.9) },
  PLN: { symbol: "zł", name: "الزلوتي البولندي", ...usd(4.0) },
  CZK: { symbol: "Kč", name: "الكرونة التشيكية", ...usd(23.5) },
  RON: { symbol: "lei", name: "الليو الروماني", ...usd(4.6) },
  HUF: { symbol: "Ft", name: "الفورنت المجري", ...usd(370, 0) },
  UAH: { symbol: "₴", name: "الهريفنيا الأوكرانية", ...usd(41.5) },
  RUB: { symbol: "₽", name: "الروبل الروسي", ...usd(96, 0) },
  USD: { symbol: "$", name: "الدولار الأمريكي", rate: USD_PER_YER, decimals: 2 },
  CAD: { symbol: "C$", name: "الدولار الكندي", ...usd(1.37) },
  BRL: { symbol: "R$", name: "الريال البرازيلي", ...usd(5.6) },
  MXN: { symbol: "MX$", name: "البيزو المكسيكي", ...usd(18.5) },
  NGN: { symbol: "₦", name: "النايرا النيجيرية", ...usd(1550, 0) },
  KES: { symbol: "KSh", name: "الشلن الكيني", ...usd(129, 0) },
  ETB: { symbol: "Br", name: "البير الإثيوبي", ...usd(120, 0) },
  ZAR: { symbol: "R", name: "الراند الجنوب أفريقي", ...usd(18.3) },
  GHS: { symbol: "₵", name: "السيدي الغاني", ...usd(14.5) },
  XOF: { symbol: "CFA", name: "فرنك غرب أفريقيا", ...usd(610, 0) },
  AUD: { symbol: "A$", name: "الدولار الأسترالي", ...usd(1.5) },
};

// Country tag convention used on products/offers: "ctry:XX"
export const countryTag = (code: string) => `ctry:${code}`;

// Does this entity (with a `tags` text[]) belong to the selected country?
// Entities with no ctry:* tag are treated as global → shown everywhere.
export const matchesCountry = (tags: string[] | null | undefined, countryCode: string | null) => {
  const ctry = (tags ?? []).find((t) => t.startsWith("ctry:"));
  if (!ctry) return true; // global item
  return ctry === countryTag(countryCode ?? "");
};
