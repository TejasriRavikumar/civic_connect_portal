export const URGENCY_STYLES = {
  EMERGENCY: { bg: "bg-urgent/10", text: "text-urgent", dot: "#FF5D3A" },
  HIGH: { bg: "bg-orange-500/10", text: "text-orange-500", dot: "#F97316" },
  MEDIUM: { bg: "bg-primary/10", text: "text-primary", dot: "#3730A3" },
  LOW: { bg: "bg-slate-500/10", text: "text-slate-500", dot: "#6B7280" },
};

export function getUrgencyStyle(level) {
  return URGENCY_STYLES[level] || URGENCY_STYLES.MEDIUM;
}