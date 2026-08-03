import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import EmptyState from "../common/EmptyState";

export default function Leaderboard({ entries }) {
  if (!entries?.length) {
    return (
      <EmptyState
        icon={Trophy}
        title="No credits yet"
        description="Resolve complaints within SLA to start earning department credits."
      />
    );
  }

  return (
    <div className="glass rounded-xl2 shadow-soft p-5">
      <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2">
        <Trophy size={16} className="text-primary" /> Department leaderboard
      </h3>
      <div className="space-y-2">
        {entries.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-ink/40 w-4">{i + 1}</span>
              <span className="text-sm font-medium">{entry.authority?.name}</span>
            </div>
            <span className="text-sm font-display font-semibold text-primary">{entry.points} pts</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}