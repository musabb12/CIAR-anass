import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const SplashScreen = () => {
  const [show, setShow] = useState(() => !sessionStorage.getItem("mared_splash_shown"));

  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("mared_splash_shown", "1");
      setShow(false);
    }, 2600);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[hsl(228_30%_7%)]"
        >
          {/* خلفية كحلية مع توهج ذهبي ناعم ونقاط */}
          <div className="absolute inset-0 dot-pattern opacity-30" />
          <div className="absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/10 blur-[100px]" />

          <div className="relative z-10 text-center px-5">
            {/* خط ذهبي علوي ينمو */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 0.9, ease: "easeOut" }}
              className="mx-auto mb-6 h-px w-24 bg-gradient-to-l from-transparent via-amber-400 to-transparent"
            />

            {/* الشعار النصي الذهبي — نفس نمط CIAR VIP */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="relative"
            >
              <div className="absolute -inset-x-8 top-0 h-px bg-gradient-to-l from-transparent via-amber-400/50 to-transparent" />
              <div className="absolute -inset-x-8 bottom-0 h-px bg-gradient-to-l from-transparent via-amber-400/50 to-transparent" />
              <h1 className="font-display bg-gradient-to-l from-amber-200 via-amber-400 to-amber-200 bg-clip-text px-8 py-2 text-6xl font-black tracking-wide text-transparent sm:text-7xl">
                CIAR
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="mt-3 font-display text-lg font-bold tracking-[0.35em] text-amber-100/90"
            >
              مــــول
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.7 }}
              className="mt-5 text-sm text-slate-300/80"
            >
              لسنا مجرد متجر، نحن نظامك البيئي الجديد
            </motion.p>

            {/* خط ذهبي سفلي ينمو */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.1, duration: 0.9, ease: "easeOut" }}
              className="mx-auto mt-6 h-px w-24 bg-gradient-to-l from-transparent via-amber-400 to-transparent"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
