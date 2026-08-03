import { motion } from "framer-motion";

const variants = {
  primary:
    "bg-primary text-white hover:bg-primary-light shadow-soft hover:shadow-glow",
  ghost:
    "bg-transparent text-ink dark:text-slate-100 hover:bg-black/5 dark:hover:bg-white/10",
  glass:
    "glass text-ink dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/10",
  danger:
    "bg-urgent text-white hover:brightness-110 shadow-soft",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  icon: Icon,
  loading = false,
  ...props
}) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl2 font-medium text-sm transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        Icon && <Icon size={17} strokeWidth={2} />
      )}
      {children}
    </motion.button>
  );
}