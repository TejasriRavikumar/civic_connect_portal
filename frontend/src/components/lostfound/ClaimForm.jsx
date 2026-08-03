import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, AlertCircle } from "lucide-react";
import Button from "../common/Button";
import { submitClaim } from "../../api/lostfound.api";
import { useToast } from "../common/Toast";

export default function ClaimForm({ itemId, onClaimed }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ proofText: "", proofImage: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await submitClaim(itemId, form);
      showToast("Claim submitted — the poster will review it", "success");
      onClaimed(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't submit claim. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass rounded-xl2 shadow-soft p-5">
      <h3 className="font-display font-semibold text-sm mb-1 flex items-center gap-2">
        <ShieldCheck size={16} className="text-primary" /> Claim this item
      </h3>
      <p className="text-xs text-ink/60 dark:text-slate-400 mb-4">
        Provide proof of ownership — the poster will review before sharing contact details.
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
        <textarea
          required
          rows={3}
          placeholder="Describe a unique detail only the owner would know"
          value={form.proofText}
          onChange={(e) => setForm({ ...form, proofText: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
        />
        <input
          placeholder="Proof image URL (optional)"
          value={form.proofImage}
          onChange={(e) => setForm({ ...form, proofImage: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
        />
        <Button type="submit" loading={loading} className="w-full">
          Submit claim
        </Button>
      </form>
    </div>
  );
}