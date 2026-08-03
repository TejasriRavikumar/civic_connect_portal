import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import CategoryGrid from "../components/dashboard/CategoryGrid";
import ComplaintList from "../components/dashboard/ComplaintList";
import FloatingActionButton from "../components/common/FloatingActionButton";
import { useAuth } from "../context/AuthContext";
import { getMyComplaints } from "../api/complaints.api";
import { useNavigate } from "react-router-dom";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyComplaints()
      .then((res) => setComplaints(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: complaints.length,
    active: complaints.filter((c) => ["SUBMITTED", "IN_PROGRESS"].includes(c.status)).length,
    resolved: complaints.filter((c) => c.status === "RESOLVED").length,
    emergency: complaints.filter((c) => c.urgency === "EMERGENCY" && c.status !== "RESOLVED").length,
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 pb-28">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display font-semibold text-2xl mb-1">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-sm text-ink/60 dark:text-slate-400">
          Here's what's happening with your reports.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={FileText} label="Total complaints" value={stats.total} accent="primary" delay={0} />
        <StatCard icon={Clock} label="Active" value={stats.active} accent="primary" delay={0.05} />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} accent="resolved" delay={0.1} />
        <StatCard icon={AlertTriangle} label="Emergency" value={stats.emergency} accent="urgent" delay={0.15} />
      </div>

      <div className="mb-10">
        <h2 className="font-display font-semibold text-lg mb-4">Report by category</h2>
        <CategoryGrid />
      </div>

      <div>
        <h2 className="font-display font-semibold text-lg mb-4">Your complaints</h2>
        <ComplaintList complaints={complaints} loading={loading} />
      </div>

      <FloatingActionButton
        onClick={() => navigate("/complaints/new")}
        icon={Plus}
        label="New complaint"
      />
    </div>
  );
}