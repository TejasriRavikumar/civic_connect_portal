import { useState } from "react";
import { motion } from "framer-motion";
import { Star, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import Button from "../common/Button";
import { confirmResolution, disputeResolution } from "../../api/complaints.api";
import { useToast } from "../common/Toast";

export default function ConfirmationPanel({ complaint, onUpdated }) {
  const { showToast } = useToast();
  const [mode, setMode] = useState(null); // "confirm" | "dispute" | null
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [disputeReason, setDisputeReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    setError("");
    if (rating === 0) {
      setError("Please rate the resolution before confirming.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await confirmResolution(complaint.id, { rating, review });
      showToast("Resolution confirmed — thank you", "success");
      onUpdated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't confirm");
    } finally {
      setLoading(false);
    }
  };

  const handleDispute = async () => {
    setError("");
    if (!disputeReason.trim()) {
      setError("Please explain why this isn't resolved.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await disputeResolution(complaint.id, disputeReason);
      showToast("Dispute sent to admin for review", "info");
      onUpdated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't submit dispute");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-5 mt-4 border border-amber-500/20"
    >
      <h3 className="font-display font-semibold text-sm mb-1">The authority marked this resolved</h3>
      <p className="text-xs text-ink/60 dark:text-slate-400 mb-4">
        Review the proof below and confirm, or dispute if the issue isn't actually fixed.
      </p>

      {complaint.resolutionProofImage && (
        <img
          src={complaint.resolutionProofImage}
          alt="Resolution proof"
          className="w-full h-44 object-cover rounded-xl mb-3"
        />
      )}
      {complaint.resolutionReport && (
        <p className="text-sm text-ink/80 dark:text-slate-300 mb-4 bg-black/5 dark:bg-white/5 rounded-xl p-3">
          {complaint.resolutionReport}
        </p>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 px-3 py-2 rounded-xl bg-urgent/10 text-urgent text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle size={13} /> {error}
        </motion.div>
      )}

      {!mode && (
        <div className="flex gap-2">
          <Button icon={CheckCircle2} onClick={() => setMode("confirm")} className="flex-1">
            Confirm resolved
          </Button>
          <Button variant="danger" icon={XCircle} onClick={() => setMode("dispute")} className="flex-1">
            Dispute
          </Button>
        </div>
      )}

      {mode === "confirm" && (
        <div className="space-y-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)}>
                <Star
                  size={22}
                  className={n <= rating ? "fill-amber-400 text-amber-400" : "text-black/20 dark:text-white/20"}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            placeholder="Optional review — how was your experience?"
            value={review}
            onChange={(e) => setReview(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
          />
          <div className="flex gap-2">
            <Button icon={CheckCircle2} loading={loading} onClick={handleConfirm} className="flex-1">
              Submit confirmation
            </Button>
            <Button variant="ghost" onClick={() => setMode(null)}>Back</Button>
          </div>
        </div>
      )}

      {mode === "dispute" && (
        <div className="space-y-3">
          <textarea
            required
            rows={3}
            placeholder="Explain why this issue isn't actually resolved"
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
          />
          <div className="flex gap-2">
            <Button variant="danger" icon={XCircle} loading={loading} onClick={handleDispute} className="flex-1">
              Submit dispute
            </Button>
            <Button variant="ghost" onClick={() => setMode(null)}>Back</Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}