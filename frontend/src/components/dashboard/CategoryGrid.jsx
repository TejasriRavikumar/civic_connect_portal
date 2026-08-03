import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Building2, Shield, HeartHandshake, Wifi, Landmark, Trash2 } from "lucide-react";

const categories = [
  { key: "Municipal", label: "Municipal", icon: Building2, color: "#3730A3" },
  { key: "Police", label: "Police", icon: Shield, color: "#1E3A8A" },
  { key: "Women Safety", label: "Women Safety", icon: HeartHandshake, color: "#DB2777" },
  { key: "Cyber Crime", label: "Cyber Crime", icon: Wifi, color: "#0EA773" },
  { key: "Public Works", label: "Public Works", icon: Landmark, color: "#B45309" },
  { key: "Sanitation", label: "Sanitation", icon: Trash2, color: "#0891B2" },
];

export default function CategoryGrid() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {categories.map((cat, i) => (
        <motion.button
          key={cat.key}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/complaints/new", { state: { category: cat.key } })}
          className="glass rounded-xl2 p-5 shadow-soft flex flex-col items-center gap-3 text-center hover:shadow-glow transition-shadow"
        >
          <div
            className="h-12 w-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${cat.color}1A` }}
          >
            <cat.icon size={22} strokeWidth={1.75} style={{ color: cat.color }} />
          </div>
          <span className="text-xs font-medium">{cat.label}</span>
        </motion.button>
      ))}
    </div>
  );
}