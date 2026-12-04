import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import Button from "../common/Button";
import { decideDispute } from "../../api/admin.api";
import { useToast } from "../common/Toast";

export default function DisputeCard({ complaint, onDecided }) {
  const { showToast } = useToast();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(null);

  const handleDecision = async (decision) => {
    setLoading(decision);
    try {
      await decideDispute(complaint.id, decision, notes);
      showToast(decision === "APPROVED" ? "Dispute resolved in favor of the authority" : "Sent back to authority", "success");
      onDecided(complaint.id);
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't process decision", "error");
    } finally {
      setLoading(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={15} className="text-urgent" />
        <h3 className="font-display font-semibold text-sm">{complaint.title}</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs text-ink/60 dark:text-slate-400 mb-4">
        <span>Citizen: {complaint.citizen?.name}</span>
        <span>Department: {complaint.department?.name}</span>
        <span>Authority: {complaint.authority?.name || "Unassigned"}</span>
        <span>Category: {complaint.category}</span>
      </div>

      {complaint.resolutionProofImage && (
        <img src={complaint.resolutionProofImage} alt="Proof" className="w-full h-40 object-cover rounded-xl mb-3" />
      )}
      {complaint.resolutionReport && (
        <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3 mb-3">
          <p className="text-xs font-medium text-ink/50 dark:text-slate-400 mb-1">Authority's report</p>
          <p className="text-sm">{complaint.resolutionReport}</p>
        </div>
      )}
      {complaint.disputeReason && (
        <div className="bg-urgent/5 rounded-xl p-3 mb-4">
          <p className="text-xs font-medium text-urgent mb-1">Citizen's dispute reason</p>
          <p className="text-sm">{complaint.disputeReason}</p>
        </div>
      )}

      <textarea
        rows={2}
        placeholder="Optional notes for the record"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none mb-3"
      />

      <div className="flex gap-2">
        <Button
          icon={CheckCircle2}
          loading={loading === "APPROVED"}
          disabled={!!loading}
          onClick={() => handleDecision("APPROVED")}
          className="flex-1"
        >
          Side with authority
        </Button>
        <Button
          variant="danger"
          icon={XCircle}
          loading={loading === "REJECTED"}
          disabled={!!loading}
          onClick={() => handleDecision("REJECTED")}
          className="flex-1"
        >
          Side with citizen
        </Button>
      </div>
    </motion.div>
  );
}