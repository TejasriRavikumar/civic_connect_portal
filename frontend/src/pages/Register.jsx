import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Phone, Building2, UserCog, ArrowRight } from "lucide-react";
import GlassCard from "../components/common/GlassCard";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../components/common/Toast";
import axiosInstance from "../api/axiosInstance";

export default function Register() {
  const { register } = useAuth();
  const { t, tDynamic, language } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState("CITIZEN");
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    departmentId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (role === "AUTHORITY") {
      axiosInstance.get("/departments").then((res) => setDepartments(res.data)).catch(() => {});
    }
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // preferredLang is saved with the account, using the language picked on the landing page
      const { user } = await register({ ...form, role, preferredLang: language });
      showToast(t("toast.accountCreated"), "success");
      navigate(user.role === "AUTHORITY" ? "/authority" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || t("toast.genericError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 relative overflow-hidden">
      <div className="absolute bottom-[-10%] right-[15%] h-[380px] w-[380px] rounded-full bg-urgent/10 blur-[120px] -z-10" />

      <GlassCard className="w-full max-w-md" hover={false}>
        <div className="mb-6">
          <h2 className="font-display font-semibold text-2xl mb-1">{t("auth.createTitle")}</h2>
          <p className="text-sm text-ink/60 dark:text-slate-400">{t("auth.registerSubtitle")}</p>
        </div>

        {/* Role toggle */}
        <div className="grid grid-cols-2 gap-2 mb-6 p-1 rounded-xl bg-black/5 dark:bg-white/5">
          {[
            { value: "CITIZEN", label: t("auth.citizen"), icon: User },
            { value: "AUTHORITY", label: t("auth.authority"), icon: UserCog },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              className={`relative flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                role === opt.value
                  ? "bg-white dark:bg-white/10 text-primary shadow-sm"
                  : "text-ink/50 dark:text-slate-400"
              }`}
            >
              <opt.icon size={15} />
              {opt.label}
            </button>
          ))}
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
            <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              required
              placeholder={t("auth.fullName")}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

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
            <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              placeholder={t("auth.phone")}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          {role === "AUTHORITY" && (
            <div className="relative">
              <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40 z-10" />
              <select
                required
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow appearance-none"
              >
                <option value="">{t("auth.department")}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{tDynamic("category", d.name)}</option>
                ))}
              </select>
            </div>
          )}

          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="password"
              required
              minLength={8}
              placeholder={t("auth.passwordHint")}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          <Button type="submit" icon={ArrowRight} loading={loading} className="w-full mt-2">
            {t("auth.createAccount")}
          </Button>
        </form>

        <p className="text-center text-sm text-ink/60 dark:text-slate-400 mt-6">
          {t("auth.alreadyHaveAccount")}{" "}
          <Link to="/login" className="text-primary font-medium">
            {t("auth.signIn")}
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}