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
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    className="mb-8 flex items-end justify-between gap-4"
  >
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{title}</h2>
      <div className="glow-line-gold mt-2 w-20" />
      {subtitle && <p className="mt-2 text-xs leading-relaxed text-muted-foreground md:text-sm">{subtitle}</p>}
    </div>
    {linkTo && (
      <Link
        to={linkTo}
        className="group flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-semibold text-foreground transition hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
      >
        {linkLabel}
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
      </Link>
    )}
  </motion.div>
);

export default SectionHeader;
