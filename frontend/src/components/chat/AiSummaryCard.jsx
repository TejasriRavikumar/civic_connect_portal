import { motion } from "framer-motion";
import { Sparkles, Tag, AlertTriangle, ListChecks } from "lucide-react";
import { getUrgencyStyle } from "../../utils/urgencyColors";

export default function AiSummaryCard({ report }) {
  const urgencyStyle = getUrgencyStyle(report.urgency);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="glass rounded-xl2 shadow-soft p-5 border border-primary/20"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
          <Sparkles size={14} className="text-primary" />
        </div>
        <h3 className="font-display font-semibold text-sm">
          {report.aiGenerated ? "AI-generated report" : "Summary (basic mode)"}
        </h3>
      </div>

      <p className="text-sm text-ink/80 dark:text-slate-300 mb-4 leading-relaxed">
        {report.summary}
      </p>

      <div className="flex items-center gap-2 mb-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10">
          <Tag size={11} /> {report.category}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${urgencyStyle.bg} ${urgencyStyle.text}`}
        >
          <AlertTriangle size={11} /> {report.urgency}
        </span>
      </div>

      {report.keyDetails?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-ink/50 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <ListChecks size={12} /> Key details
          </p>
          <ul className="space-y-1.5">
            {report.keyDetails.map((detail, i) => (
              <li key={i} className="text-xs text-ink/70 dark:text-slate-400 flex items-start gap-1.5">
                <span className="text-primary mt-0.5">•</span> {detail}
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}