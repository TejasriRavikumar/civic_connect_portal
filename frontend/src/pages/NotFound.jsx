import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-16 w-16 rounded-2xl glass flex items-center justify-center mb-6"
      >
        <Compass size={28} className="text-primary" strokeWidth={1.5} />
      </motion.div>
      <h1 className="font-display font-semibold text-2xl mb-2">Page not found</h1>
      <p className="text-sm text-ink/60 dark:text-slate-400 mb-6">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="text-primary font-medium text-sm">
        Back to home
      </Link>
    </div>
  );
}