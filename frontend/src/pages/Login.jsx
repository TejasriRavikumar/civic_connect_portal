import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import GlassCard from "../components/common/GlassCard";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../components/common/Toast";

export default function Login() {
  const { login } = useAuth();
  const { t, selectLanguage } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user } = await login(form.email, form.password);

      // Apply the language saved on the account (e.g. logging in from a new device)
      if (user.preferredLang) selectLanguage(user.preferredLang);

      showToast(t("toast.signedIn"), "success");
      if (user.role === "AUTHORITY") navigate("/authority");
      else if (user.role === "ADMIN") navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || t("toast.genericError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[20%] h-[380px] w-[380px] rounded-full bg-primary/15 blur-[120px] -z-10" />

      <GlassCard className="w-full max-w-md" hover={false}>
        <div className="mb-7">
          <h2 className="font-display font-semibold text-2xl mb-1">{t("auth.welcomeBack")}</h2>
          <p className="text-sm text-ink/60 dark:text-slate-400">{t("auth.loginSubtitle")}</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-4 py-2.5 rounded-xl bg-urgent/10 text-urgent text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="email"
              required
              placeholder={t("auth.email")}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="password"
              required
              placeholder={t("auth.password")}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          <Button type="submit" icon={LogIn} loading={loading} className="w-full mt-2">
            {t("auth.signIn")}
          </Button>
        </form>

        <p className="text-center text-sm text-ink/60 dark:text-slate-400 mt-6">
          {t("auth.newHere")}{" "}
          <Link to="/register" className="text-primary font-medium">
            {t("auth.createAccount")}
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}