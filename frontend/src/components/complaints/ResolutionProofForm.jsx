import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle } from "lucide-react";
import Button from "../common/Button";
import ImageUploader from "../common/ImageUploader";
import { submitResolutionProof } from "../../api/complaints.api";
import { useToast } from "../common/Toast";

export default function ResolutionProofForm({ complaintId, onSubmitted }) {
  const { showToast } = useToast();
  const [proofImage, setProofImage] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!proofImage) {
      setError("A photo proving the issue was resolved is required.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await submitResolutionProof(complaintId, {
        resolutionProofImage: proofImage,
        resolutionReport: report,
      });
      showToast("Resolution submitted for citizen confirmation", "success");
      onSubmitted(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't submit resolution");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass rounded-xl2 shadow-soft p-5 mt-4">
      <h3 className="font-display font-semibold text-sm mb-1">Mark as resolved</h3>
      <p className="text-xs text-ink/60 dark:text-slate-400 mb-4">
        Attach proof and a short report. The citizen will confirm before credit is awarded.
      </p>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 px-3 py-2 rounded-xl bg-urgent/10 text-urgent text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle size={13} /> {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <ImageUploader value={proofImage} onChange={setProofImage} />
        <textarea
          required
          rows={3}
          placeholder="Briefly describe what was done to resolve this"
          value={report}
          onChange={(e) => setReport(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
        />
        <Button type="submit" icon={CheckCircle2} loading={loading} className="w-full">
          Submit for confirmation
        </Button>
      </form>
    </div>
  );
}