import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, accent = "primary", delay = 0 }) {
  const accents = {
    primary: "bg-primary/10 text-primary",
    urgent: "bg-urgent/10 text-urgent",
    resolved: "bg-resolved/10 text-resolved",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass rounded-xl2 p-5 shadow-soft flex items-center gap-4"
    >
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${accents[accent]}`}>
        <Icon size={20} strokeWidth={1.75} />
      </div>
      <div>
        <p className="text-2xl font-display font-semibold leading-none mb-1">{value}</p>
        <p className="text-xs text-ink/50 dark:text-slate-400">{label}</p>
      </div>
    </motion.div>
  );
}