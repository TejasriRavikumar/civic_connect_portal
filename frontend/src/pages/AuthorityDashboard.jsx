import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import ComplaintList from "../components/dashboard/ComplaintList";
import CreditBadge from "../components/credits/CreditBadge";
import Leaderboard from "../components/credits/Leaderboard";
import { useLanguage } from "../context/LanguageContext";
import { getDepartmentComplaints } from "../api/complaints.api";
import { getMyCredits, getLeaderboard } from "../api/credits.api";

export default function AuthorityDashboard() {
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [credits, setCredits] = useState({ total: 0, history: [] });
  const [leaderboard, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDepartmentComplaints(), getMyCredits(), getLeaderboard()])
      .then(([complaintsRes, creditsRes, leaderboardRes]) => {
        setComplaints(complaintsRes.data);
        setCredits(creditsRes.data);
        setLeaderboardData(leaderboardRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "SUBMITTED").length,
    inProgress: complaints.filter((c) => c.status === "IN_PROGRESS").length,
    overdue: complaints.filter(
      (c) => !["RESOLVED", "CLOSED"].includes(c.status) && new Date(c.slaDeadline) < new Date()
    ).length,
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="font-display font-semibold text-2xl mb-1">{t("dashboard.departmentQueue")}</h1>
          <p className="text-sm text-ink/60 dark:text-slate-400">{t("dashboard.authoritySubtitle")}</p>
        </div>
        <CreditBadge points={credits.total} />
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={FileText} label={t("dashboard.total")} value={stats.total} accent="primary" delay={0} />
        <StatCard icon={Clock} label={t("dashboard.pending")} value={stats.pending} accent="primary" delay={0.05} />
        <StatCard icon={CheckCircle2} label={t("dashboard.inProgress")} value={stats.inProgress} accent="resolved" delay={0.1} />
        <StatCard icon={AlertTriangle} label={t("dashboard.overdue")} value={stats.overdue} accent="urgent" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="font-display font-semibold text-lg mb-4">{t("dashboard.assignedComplaints")}</h2>
          <ComplaintList
            complaints={complaints}
            loading={loading}
            emptyTitle={t("complaint.noAssignedTitle")}
            emptyDescription={t("complaint.noAssignedDesc")}
          />
        </div>
        <div>
          <Leaderboard entries={leaderboard} />
        </div>
      </div>
    </div>
  );
}