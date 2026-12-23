import { motion } from "framer-motion";

type PaymentMethod = {
  key: string;
  label: string;
  iconUrl: string;
  imageClassName?: string;
};

const paymentMethods: PaymentMethod[] = [
  {
    key: "ciar-prepaid",
    label: "CIAR Prepaid",
    iconUrl: "/payment/ciar-prepaid.png",
    imageClassName: "h-14 sm:h-16 w-auto rounded-lg shadow-md ring-1 ring-black/10 dark:ring-white/10",
  },
  {
    key: "whish",
    label: "Whish Money",
    iconUrl: "/payment/whish-money.png",
    imageClassName: "h-12 sm:h-14 w-auto rounded-md object-contain",
  },
  { key: "mada", label: "mada", iconUrl: "/payment/mada.svg" },
  { key: "visa", label: "Visa", iconUrl: "/payment/visa.svg" },
  { key: "mastercard", label: "Mastercard", iconUrl: "/payment/mastercard.svg" },
  { key: "paypal", label: "PayPal", iconUrl: "/payment/paypal.svg" },
  { key: "applepay", label: "Apple Pay", iconUrl: "/payment/apple-pay.svg" },
  { key: "stcpay", label: "stc pay", iconUrl: "/payment/stc-pay.svg" },
  { key: "tamara", label: "tamara", iconUrl: "/payment/tamara.svg" },
];

const PaymentMethods = () => (
  <section className="relative py-16 sm:py-20">
    <div className="dot-pattern pointer-events-none absolute inset-0 opacity-20" />
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mb-10 text-center"
      >
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          طرق الدفع
        </h2>
        <div className="mx-auto mt-3 h-px w-16 bg-gradient-to-l from-transparent via-amber-400 to-transparent" />
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          ادفع بأمان عبر خيارات دفع موثوقة ومدعومة رسمياً في مول CIAR
        </p>
      </motion.div>

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-8 sm:gap-x-10">
        {paymentMethods.map((method, idx) => (
          <motion.div
            key={method.key}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="flex items-center justify-center"
          >
            <img
              src={method.iconUrl}
              alt={method.label}
              className={method.imageClassName ?? "h-12 w-auto shrink-0 object-contain sm:h-14"}
              loading="lazy"
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default PaymentMethods;
