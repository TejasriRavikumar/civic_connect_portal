import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import EmptyState from "../common/EmptyState";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

export default function Leaderboard({ entries }) {
  const { t } = useLanguage();
  const { user } = useAuth();

  if (!entries?.length) {
    return (
      <EmptyState
        icon={Trophy}
        title={t("credits.noneTitle")}
        description={t("credits.noneDesc")}
      />
    );
  }

  return (
    <div className="glass rounded-xl2 shadow-soft p-5">
      <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2">
        <Trophy size={16} className="text-primary" /> {t("credits.leaderboard")}
      </h3>
      <div className="space-y-2">
        {entries.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
              entry.id === user?.id
                ? "bg-primary/10"
                : "hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-ink/40 w-4">{i + 1}</span>
              <span className="text-sm font-medium">{entry.name}</span>
            </div>
            <span className="text-sm font-display font-semibold text-primary">
              {t("credits.points", { n: entry.points })}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}