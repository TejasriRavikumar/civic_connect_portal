import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock } from "lucide-react";
import StatusPulse from "../common/StatusPulse";
import { STATUS_STYLES } from "../../utils/statusLabels";
import { formatDate, daysRemaining } from "../../utils/formatDate";
import { useLanguage } from "../../context/LanguageContext";

export default function ComplaintCard({ complaint, delay = 0 }) {
  const navigate = useNavigate();
  const { t, tDynamic } = useLanguage();
  const remaining = daysRemaining(complaint.slaDeadline);
  const pulseLevel = complaint.status === "RESOLVED" ? "RESOLVED" : complaint.urgency;

  let timeLabel;
  if (complaint.status === "RESOLVED" && complaint.resolvedAt) {
    timeLabel = formatDate(complaint.resolvedAt);
  } else if (remaining >= 0) {
    timeLabel = t("complaint.daysLeft", { n: remaining });
  } else {
    timeLabel = t("complaint.overdue");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3 }}
      onClick={() => navigate(`/complaints/${complaint.id}`)}
      className="glass rounded-xl2 p-5 shadow-soft cursor-pointer hover:shadow-glow transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[complaint.status]}`}>
          {tDynamic("status", complaint.status)}
        </span>
        <StatusPulse level={pulseLevel} showLabel={false} size="sm" />
      </div>

      <h3 className="font-display font-semibold text-sm mb-1.5 line-clamp-1">{complaint.title}</h3>
      <p className="text-xs text-ink/60 dark:text-slate-400 line-clamp-2 mb-4">
        {complaint.description}
      </p>

      <div className="flex items-center justify-between text-xs text-ink/50 dark:text-slate-500 pt-3 border-t border-black/5 dark:border-white/10">
        <span className="flex items-center gap-1">
          <MapPin size={12} /> {complaint.locality || tDynamic("category", complaint.category)}
        </span>
        <span className="flex items-center gap-1 font-mono">
          <Clock size={12} />
          {timeLabel}
        </span>
      </div>
    </motion.div>
  );
}