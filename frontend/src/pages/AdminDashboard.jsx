import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import DisputeCard from "../components/admin/DisputeCard";
import StuckComplaintCard from "../components/admin/StuckComplaintCard";
import EmptyState from "../components/common/EmptyState";
import { SkeletonGrid } from "../components/common/Skeleton";
import { getDisputes, getStuckComplaints } from "../api/admin.api";

export default function AdminDashboard() {
  const [tab, setTab] = useState("disputes");
  const [disputes, setDisputes] = useState([]);
  const [stuck, setStuck] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([getDisputes(), getStuckComplaints()])
      .then(([d, s]) => {
        setDisputes(d.data);
        setStuck(s.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-display font-semibold text-2xl mb-1 flex items-center gap-2">
          <ShieldCheck size={22} className="text-primary" /> Admin
        </h1>
        <p className="text-sm text-ink/60 dark:text-slate-400">
          Review disputed resolutions and reassign stuck complaints.
        </p>
      </motion.div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("disputes")}
          className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors ${
            tab === "disputes" ? "bg-primary text-white" : "glass text-ink/60 dark:text-slate-400"
          }`}
        >
          <AlertTriangle size={14} /> Disputes ({disputes.length})
        </button>
        <button
          onClick={() => setTab("stuck")}
          className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors ${
            tab === "stuck" ? "bg-primary text-white" : "glass text-ink/60 dark:text-slate-400"
          }`}
        >
          <Clock size={14} /> Stuck complaints ({stuck.length})
        </button>
      </div>

      {loading ? (
        <SkeletonGrid count={2} />
      ) : tab === "disputes" ? (
        disputes.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No disputes" description="Nothing currently needs your review." />
        ) : (
          <div className="space-y-4">
            {disputes.map((c) => (
              <DisputeCard key={c.id} complaint={c} onDecided={fetchAll} />
            ))}
          </div>
        )
      ) : stuck.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nothing stuck" description="All complaints are being actively handled." />
      ) : (
        <div className="space-y-3">
          {stuck.map((c) => (
            <StuckComplaintCard key={c.id} complaint={c} onReassigned={fetchAll} />
          ))}
        </div>
      )}
    </div>
  );
}