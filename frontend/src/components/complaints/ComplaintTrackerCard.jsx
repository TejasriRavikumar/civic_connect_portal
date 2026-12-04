import { motion } from "framer-motion";
import { MapPin, Layers } from "lucide-react";
import StatusPulse from "../common/StatusPulse";
import SlaCountdown from "./SlaCountdown";
import StatusUpdateControl from "./StatusUpdateControl";
import ResolutionProofForm from "./ResolutionProofForm";
import ConfirmationPanel from "./ConfirmationPanel";
import { STATUS_LABELS, STATUS_STYLES } from "../../utils/statusLabels";
import { formatDate } from "../../utils/formatDate";
import { useAuth } from "../../context/AuthContext";

const STAGES = ["SUBMITTED", "IN_PROGRESS", "PENDING_VERIFICATION", "RESOLVED"];

export default function ComplaintTrackerCard({ complaint, onUpdated }) {
  const { user } = useAuth();
  const stageIndex = STAGES.indexOf(complaint.status);
  const pulseLevel = complaint.status === "RESOLVED" ? "RESOLVED" : complaint.urgency;

  const isAssignedAuthority =
    user?.role === "AUTHORITY" && user.departmentId === complaint.departmentId;
  const isOwner = user?.role === "CITIZEN" && user.id === complaint.citizenId;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-6"
    >
      <div className="flex items-start justify-between mb-5">
        <div>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[complaint.status]}`}>
            {STATUS_LABELS[complaint.status]}
          </span>
          <h2 className="font-display font-semibold text-xl mt-3 mb-1">{complaint.title}</h2>
          <p className="text-sm text-ink/60 dark:text-slate-400">{complaint.description}</p>
        </div>
        <StatusPulse level={pulseLevel} showLabel={false} />
      </div>

      {stageIndex >= 0 && (
        <div className="flex items-center mb-6">
          {STAGES.map((stage, i) => (
            <div key={stage} className="flex items-center flex-1 last:flex-none">
              <div
                className={`h-2.5 w-2.5 rounded-full ${
                  i <= stageIndex ? "bg-primary" : "bg-black/10 dark:bg-white/10"
                }`}
              />
              {i < STAGES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-1.5 rounded-full ${
                    i < stageIndex ? "bg-primary" : "bg-black/10 dark:bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
        <div className="flex items-center gap-2 text-ink/70 dark:text-slate-300">
          <MapPin size={15} /> {complaint.locality || complaint.location}
          {complaint.district && <span className="text-ink/40 dark:text-slate-500">· {complaint.district}</span>}
        </div>
        <div className="flex items-center gap-2 text-ink/70 dark:text-slate-300">
          <Layers size={15} /> {complaint.category}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-black/5 dark:border-white/10">
        <SlaCountdown deadline={complaint.slaDeadline} resolved={complaint.status === "RESOLVED"} />
        <span className="text-xs text-ink/40 dark:text-slate-500 font-mono">
          Filed {formatDate(complaint.createdAt)}
        </span>
      </div>

      {isAssignedAuthority && (
        <StatusUpdateControl complaint={complaint} onUpdated={onUpdated} />
      )}

      {isAssignedAuthority && complaint.status === "IN_PROGRESS" && (
        <ResolutionProofForm complaintId={complaint.id} onSubmitted={onUpdated} />
      )}

      {isOwner && complaint.status === "PENDING_VERIFICATION" && (
        <ConfirmationPanel complaint={complaint} onUpdated={onUpdated} />
      )}

      {isOwner && complaint.feedback && (
        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10 text-xs text-ink/60 dark:text-slate-400">
          You rated this resolution {complaint.feedback.rating}/5
          {complaint.feedback.review && ` — "${complaint.feedback.review}"`}
        </div>
      )}
    </motion.div>
  );
}