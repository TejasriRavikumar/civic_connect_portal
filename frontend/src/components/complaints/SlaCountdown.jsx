import { Clock } from "lucide-react";
import { daysRemaining } from "../../utils/formatDate";

export default function SlaCountdown({ deadline, resolved }) {
  const remaining = daysRemaining(deadline);
  const overdue = remaining < 0 && !resolved;

  if (resolved) {
    return (
      <div className="flex items-center gap-2 text-resolved text-sm font-medium">
        <Clock size={15} /> Resolved within SLA
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-sm font-medium ${overdue ? "text-urgent" : "text-ink/70 dark:text-slate-300"}`}>
      <Clock size={15} />
      {overdue ? `Overdue by ${Math.abs(remaining)} day${Math.abs(remaining) !== 1 ? "s" : ""}` : `${remaining} day${remaining !== 1 ? "s" : ""} remaining`}
    </div>
  );
}