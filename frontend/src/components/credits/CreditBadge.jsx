import { Award } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext";

export default function CreditBadge({ points }) {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-xl2 shadow-soft px-5 py-4 flex items-center gap-3"
    >
      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
        <Award size={18} className="text-white" />
      </div>
      <div>
        <p className="text-lg font-display font-semibold leading-none">{points}</p>
        <p className="text-xs text-ink/50 dark:text-slate-400">{t("credits.earned")}</p>
      </div>
    </motion.div>
  );
}