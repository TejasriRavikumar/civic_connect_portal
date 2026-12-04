import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, Building2, ShieldCheck, Save } from "lucide-react";
import GlassCard from "../components/common/GlassCard";
import Button from "../components/common/Button";
import CreditBadge from "../components/credits/CreditBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/common/Toast";
import { useLanguage, SUPPORTED_LANGUAGES } from "../context/LanguageContext";
import axiosInstance from "../api/axiosInstance";
import { getMyCredits } from "../api/credits.api";

export default function Profile() {
  const { user } = useAuth();
  const { selectLanguage } = useLanguage();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    preferredLang: user?.preferredLang || "en",
  });
  const [loading, setLoading] = useState(false);
  const [credits, setCredits] = useState(null);

  useEffect(() => {
    if (user?.role === "AUTHORITY") {
      getMyCredits().then((res) => setCredits(res.data)).catch(() => {});
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put("/users/me", form);

      // Switch the whole UI to the newly saved language immediately
      selectLanguage(form.preferredLang);

      const updatedUser = { ...user, ...form };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      showToast("Profile updated", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-2">
        <h1 className="font-display font-semibold text-2xl mb-1">Your profile</h1>
        <p className="text-sm text-ink/60 dark:text-slate-400">
          Manage your account details and preferences.
        </p>
      </motion.div>

      {user.role === "AUTHORITY" && credits && <CreditBadge points={credits.total} />}

      <GlassCard hover={false}>
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-black/5 dark:border-white/10">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white font-display font-semibold text-xl">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-display font-semibold text-lg">{user.name}</p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              <ShieldCheck size={11} /> {user.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-1.5 block">
              Full name
            </label>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-1.5 block">
              Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                disabled
                value={user.email}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm text-ink/50 dark:text-slate-500 cursor-not-allowed"
              />
            </div>
            <p className="text-[11px] text-ink/40 dark:text-slate-500 mt-1">Email can't be changed.</p>
          </div>

          <div>
            <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-1.5 block">
              Phone number
            </label>
            <div className="relative">
              <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Not set"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-1.5 block">
              Preferred language
            </label>
            <select
              value={form.preferredLang}
              onChange={(e) => setForm({ ...form, preferredLang: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow appearance-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.native} — {lang.label}
                </option>
              ))}
            </select>
          </div>

          {user.role === "AUTHORITY" && (
            <div>
              <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-1.5 block">
                Department
              </label>
              <div className="relative">
                <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
                <input
                  disabled
                  value={user.departmentId ? "Assigned" : "Not assigned"}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm text-ink/50 dark:text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          )}

          <Button type="submit" icon={Save} loading={loading} className="w-full mt-2">
            Save changes
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}