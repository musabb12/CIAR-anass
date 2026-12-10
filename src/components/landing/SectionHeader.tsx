import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  title: string;
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
}

const SectionHeader = ({ title, subtitle, linkTo, linkLabel = "عرض الكل" }: Props) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.45, ease: "easeOut" }}
    className="mb-6 flex items-end justify-between gap-4"
  >
    <div>
      <h2 className="text-xl font-black text-foreground md:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-xs text-muted-foreground md:text-sm">{subtitle}</p>}
    </div>
    {linkTo && (
      <Link
        to={linkTo}
        className="group flex shrink-0 items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400"
      >
        {linkLabel}
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
      </Link>
    )}
  </motion.div>
);

export default SectionHeader;
