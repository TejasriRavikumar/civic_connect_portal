import { motion } from "framer-motion";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center text-center py-20 px-6"
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full animate-floatUp" />
        <div className="relative h-16 w-16 rounded-2xl glass flex items-center justify-center animate-floatUp">
          <Icon size={28} className="text-primary" strokeWidth={1.5} />
        </div>
      </div>
      <h3 className="font-display font-semibold text-lg mb-1.5">{title}</h3>
      <p className="text-sm text-ink/60 dark:text-slate-400 max-w-sm mb-6">{description}</p>
      {action}
    </motion.div>
  );
}