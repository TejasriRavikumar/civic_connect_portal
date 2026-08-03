import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, FileText } from "lucide-react";
import Button from "../common/Button";
import { decideClaim } from "../../api/lostfound.api";
import { useToast } from "../common/Toast";

export default function ClaimsReviewList({ claims, onDecided }) {
  const { showToast } = useToast();
  const [loadingId, setLoadingId] = useState(null);

  const handleDecision = async (claimId, decision) => {
    setLoadingId(claimId);
    try {
      const { data } = await decideClaim(claimId, decision);
      onDecided(data);
      showToast(decision === "APPROVED" ? "Claim approved" : "Claim rejected", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't update claim", "error");
    } finally {
      setLoadingId(null);
    }
  };

  const pending = claims.filter((c) => c.status === "PENDING");

  if (!claims.length) return null;

  return (
    <div className="glass rounded-xl2 shadow-soft p-5">
      <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2">
        <FileText size={16} className="text-primary" /> Claims on this item
      </h3>

      <div className="space-y-3">
        {claims.map((claim) => (
          <motion.div
            key={claim.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-black/5 dark:bg-white/5"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{claim.claimant.name}</span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  claim.status === "APPROVED"
                    ? "bg-resolved/10 text-resolved"
                    : claim.status === "REJECTED"
                    ? "bg-urgent/10 text-urgent"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {claim.status}
              </span>
            </div>
            <p className="text-xs text-ink/60 dark:text-slate-400 mb-3">{claim.proofText}</p>

            {claim.status === "PENDING" && (
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  icon={CheckCircle2}
                  loading={loadingId === claim.id}
                  onClick={() => handleDecision(claim.id, "APPROVED")}
                  className="flex-1 !py-1.5 !text-xs"
                >
                  Approve
                </Button>
                <Button
                  variant="danger"
                  icon={XCircle}
                  loading={loadingId === claim.id}
                  onClick={() => handleDecision(claim.id, "REJECTED")}
                  className="flex-1 !py-1.5 !text-xs"
                >
                  Reject
                </Button>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {pending.length === 0 && claims.some((c) => c.status === "APPROVED") && (
        <p className="text-xs text-ink/50 dark:text-slate-500 mt-3">
          A claim has been approved — check the exchange details above.
        </p>
      )}
    </div>
  );
}