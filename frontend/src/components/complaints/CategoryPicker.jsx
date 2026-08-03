import { Building2, Shield, HeartHandshake, Wifi, Landmark, Trash2 } from "lucide-react";

export const CATEGORIES = [
  { key: "Municipal", label: "Municipal", icon: Building2, color: "#3730A3" },
  { key: "Police", label: "Police", icon: Shield, color: "#1E3A8A" },
  { key: "Women Safety", label: "Women Safety", icon: HeartHandshake, color: "#DB2777" },
  { key: "Cyber Crime", label: "Cyber Crime", icon: Wifi, color: "#0EA773" },
  { key: "Public Works", label: "Public Works", icon: Landmark, color: "#B45309" },
  { key: "Sanitation", label: "Sanitation", icon: Trash2, color: "#0891B2" },
];

export default function CategoryPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.key}
          type="button"
          onClick={() => onChange(cat.key)}
          className={`rounded-xl2 p-4 flex flex-col items-center gap-2 text-center transition-all ${
            value === cat.key
              ? "glass ring-2 ring-primary shadow-glow"
              : "glass opacity-60 hover:opacity-100"
          }`}
        >
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${cat.color}1A` }}
          >
            <cat.icon size={18} style={{ color: cat.color }} strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium leading-tight">{cat.label}</span>
        </button>
      ))}
    </div>
  );
}