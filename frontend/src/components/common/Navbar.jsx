

import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, LayoutDashboard, Search, User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-40 glass border-b border-white/40 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="h-9 w-9 rounded-xl2 bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-white text-base font-bold font-display shadow-glow group-hover:scale-105 transition-transform">
            C
          </span>
          <span className="font-display font-semibold text-xl tracking-tight text-ink dark:text-white">
            CivicConnect
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {user && (
            <Link
              to={user.role === "AUTHORITY" ? "/authority" : "/dashboard"}
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-ink/70 dark:text-slate-300 hover:text-primary transition-colors"
            >
              <LayoutDashboard size={16} />
              {t("nav.dashboard")}
            </Link>
          )}
          {user?.role === "CITIZEN" && (
            <Link
              to="/lost-found"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-ink/70 dark:text-slate-300 hover:text-primary transition-colors"
            >
              <Search size={16} />
              {t("nav.lostFound")}
            </Link>
          )}

          {user && (
            <Link
              to="/profile"
              className="h-9 w-9 rounded-full glass flex items-center justify-center hover:bg-white/80 dark:hover:bg-white/10 transition-colors"
              aria-label="Profile"
            >
              <User size={15} />
            </Link>
          )}

          <LanguageSwitcher />
          <ThemeToggle />

          {user ? (
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="h-9 w-9 rounded-full glass flex items-center justify-center hover:bg-urgent/10 hover:text-urgent transition-colors"
              aria-label={t("nav.signOut")}
            >
              <LogOut size={15} />
            </button>
          ) : (
            <Link to="/login">
              <button className="h-9 px-4 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-light transition-colors">
                {t("nav.signIn")}
              </button>
            </Link>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
