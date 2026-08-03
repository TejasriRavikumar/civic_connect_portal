import { motion } from "framer-motion";

export default function GlassCard({
  children,
  className = "",
  hover = true,
  as: Component = motion.div,
  ...props
}) {
  return (
    <Component
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={hover ? { y: -4 } : undefined}
      className={`glass rounded-xl2 shadow-soft dark:shadow-softDark p-6 transition-shadow duration-300 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}