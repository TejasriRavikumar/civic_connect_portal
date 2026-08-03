const config = {
  EMERGENCY: { color: "#FF5D3A", speed: "0.9s", label: "Emergency" },
  HIGH: { color: "#FF8A5D", speed: "1.3s", label: "High priority" },
  MEDIUM: { color: "#3730A3", speed: "1.8s", label: "In queue" },
  LOW: { color: "#6B7280", speed: "2.4s", label: "Low priority" },
  RESOLVED: { color: "#0EA773", speed: "0s", label: "Resolved" },
};

export default function StatusPulse({ level = "MEDIUM", showLabel = true, size = "md" }) {
  const { color, speed, label } = config[level] || config.MEDIUM;
  const dims = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <div className="inline-flex items-center gap-2">
      <span className="relative flex items-center justify-center">
        {speed !== "0s" && (
          <span
            className={`absolute inline-flex ${dims} rounded-full`}
            style={{
              backgroundColor: color,
              animation: `pulseRing ${speed} cubic-bezier(0.4,0,0.6,1) infinite`,
            }}
          />
        )}
        <span
          className={`relative inline-flex rounded-full ${dims}`}
          style={{ backgroundColor: color }}
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-ink/70 dark:text-slate-300">
          {label}
        </span>
      )}
    </div>
  );
}