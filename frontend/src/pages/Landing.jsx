import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, MapPin, MessageSquareText, Award, ArrowRight } from "lucide-react";
import { useLanguage, SUPPORTED_LANGUAGES } from "../context/LanguageContext";
import ThemeToggle from "../components/common/ThemeToggle";

const featureKeys = ["location", "ai", "sla", "credits"];
const featureIcons = {
  location: MapPin,
  ai: MessageSquareText,
  sla: ShieldCheck,
  credits: Award,
};

export default function Landing() {
  const { language, selectLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleSelect = (code) => {
    selectLanguage(code);
    setTimeout(() => navigate("/register"), 350);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-10%] left-[-5%] h-[420px] w-[420px] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] h-[420px] w-[420px] rounded-full bg-urgent/10 blur-[120px]" />
      </div>

      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      <div className="max-w-5xl mx-auto px-6 pt-24 pb-16 flex flex-col items-center text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-primary mb-6"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-resolved animate-pulse" />
          {t("landing.badge")}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-semibold text-4xl sm:text-6xl leading-[1.1] tracking-tight mb-5"
        >
          {t("landing.titleLine1")}
          <br />
          <span className="text-primary">{t("landing.titleLine2")}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-ink/60 dark:text-slate-400 text-base sm:text-lg max-w-xl mb-12"
        >
          {t("landing.subtitle")}
        </motion.p>

        {/* Language picker — the hero interaction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6"
        >
          {SUPPORTED_LANGUAGES.map((lang, i) => (
            <motion.button
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + i * 0.05 }}
              whileHover={{ y: -4, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative aspect-square sm:aspect-[4/3] rounded-xl2 glass shadow-soft flex flex-col items-center justify-center gap-1 transition-colors ${
                language === lang.code ? "ring-2 ring-primary" : ""
              }`}
            >
              <span className="font-display font-semibold text-lg">{lang.native}</span>
              <span className="text-xs text-ink/50 dark:text-slate-500">{lang.label}</span>
            </motion.button>
          ))}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={() => navigate("/register")}
          className="inline-flex items-center gap-1.5 text-sm text-ink/50 dark:text-slate-500 hover:text-primary transition-colors"
        >
          {t("landing.skip")} <ArrowRight size={14} />
        </motion.button>
      </div>

      {/* Feature grid */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featureKeys.map((key, i) => {
            const Icon = featureIcons[key];
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass rounded-xl2 p-6 shadow-soft hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-primary" strokeWidth={1.75} />
                </div>
                <h3 className="font-display font-semibold text-sm mb-1.5">
                  {t(`landing.features.${key}.title`)}
                </h3>
                <p className="text-xs text-ink/60 dark:text-slate-400 leading-relaxed">
                  {t(`landing.features.${key}.desc`)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <footer className="text-center text-xs text-ink/40 dark:text-slate-500 pb-8">
        {t("landing.alreadyRegistered")}{" "}
        <a href="/login" className="text-primary font-medium">{t("landing.signIn")}</a>
      </footer>
    </div>
  );
}