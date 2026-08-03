import { motion } from "framer-motion";
import { Plus } from "lucide-react";

export default function FloatingActionButton({ onClick, icon: Icon = Plus, label }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="fixed bottom-8 right-8 z-30 flex items-center gap-2 h-14 px-6 rounded-full bg-primary text-white shadow-soft hover:shadow-glow hover:bg-primary-light transition-colors"
    >
      <Icon size={20} />
      {label && <span className="font-medium text-sm pr-1">{label}</span>}
    </motion.button>
  );
}