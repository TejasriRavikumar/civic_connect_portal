import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import Button from "../common/Button";
import { reassignComplaint } from "../../api/admin.api";
import { useToast } from "../common/Toast";
import axiosInstance from "../../api/axiosInstance";
import { formatDate } from "../../utils/formatDate";

export default function StuckComplaintCard({ complaint, onReassigned }) {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [targetDept, setTargetDept] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axiosInstance.get("/departments").then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  const handleReassign = async () => {
    if (!targetDept) return;
    setLoading(true);
    try {
      await reassignComplaint(complaint.id, targetDept);
      showToast("Complaint reassigned", "success");
      onReassigned(complaint.id);
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't reassign", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-5 flex items-center justify-between gap-4"
    >
      <div>
        <h3 className="font-display font-semibold text-sm mb-1">{complaint.title}</h3>
        <p className="text-xs text-ink/60 dark:text-slate-400">
          {complaint.department?.name} · Filed {formatDate(complaint.createdAt)} · No action yet
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <select
          value={targetDept}
          onChange={(e) => setTargetDept(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs"
        >
          <option value="">Reassign to...</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <Button icon={RefreshCw} loading={loading} disabled={!targetDept} onClick={handleReassign} className="!py-2 !px-3">
          Go
        </Button>
      </div>
    </motion.div>
  );
}