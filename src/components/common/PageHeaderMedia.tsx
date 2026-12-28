import { useEffect, useMemo, useState } from "react";
import { useSiteContent, DEFAULT_PAGE_HEADERS, type PageHeadersContent } from "@/hooks/useSiteContent";

/**
 * خلفية ترويسة الصفحة — صور تتناوب بتلاشٍ ناعم أو فيديو حلقي.
 * تُدار من لوحة الأدمن (إدارة المحتوى ← خلفيات الصفحات).
 * تُركب كطبقة absolute في قاع الترويسة، والتدرّجات فوقها تحفظ قراءة النص.
 */
const PageHeaderMedia = ({ page, intervalMs = 5200 }: { page: string; intervalMs?: number }) => {
  const headers = useSiteContent<PageHeadersContent>("page_headers", DEFAULT_PAGE_HEADERS);
  const conf = headers[page] ?? DEFAULT_PAGE_HEADERS[page];
  const images = useMemo(() => (conf?.images ?? []).filter(Boolean), [conf]);
  const [idx, setIdx] = useState(0);

  const hasVideo = Boolean(conf?.video);
  useEffect(() => {
    if (hasVideo || images.length < 2) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % images.length), intervalMs);
    return () => window.clearInterval(t);
  }, [images.length, hasVideo, intervalMs]);

  if (!conf?.enabled) return null;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {hasVideo ? (
        <video
          key={conf.video}
          src={conf.video}
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      ) : (
        images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1600ms] ease-out"
            style={{ opacity: i === idx % Math.max(images.length, 1) ? 1 : 0 }}
          />
        ))
      )}
      {/* تمويه كحلي موحّد — يحفظ هوية الترويسة وقراءة النص فوق أي صورة */}
      <div className="absolute inset-0 bg-[hsl(209_63%_10%)] opacity-[0.38]" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, hsl(209 63% 10% / 0.3) 0%, hsl(209 63% 10% / 0.1) 45%, hsl(209 63% 10% / 0.72) 100%)",
        }}
      />
    </div>
  );
};

export default PageHeaderMedia;
