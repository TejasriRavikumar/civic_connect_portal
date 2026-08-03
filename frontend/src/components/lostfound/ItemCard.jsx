import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MapPin, PackageSearch, PackageCheck } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

const TYPE_STYLES = {
  LOST: { label: "Lost", bg: "bg-urgent/10", text: "text-urgent", icon: PackageSearch },
  FOUND: { label: "Found", bg: "bg-resolved/10", text: "text-resolved", icon: PackageCheck },
};

export default function ItemCard({ item, delay = 0 }) {
  const navigate = useNavigate();
  const style = TYPE_STYLES[item.type];
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3 }}
      onClick={() => navigate(`/lost-found/${item.id}`)}
      className="glass rounded-xl2 shadow-soft overflow-hidden cursor-pointer hover:shadow-glow transition-shadow"
    >
      {item.imageUrl ? (
        <div className="h-36 bg-black/5 dark:bg-white/5">
          <img src={item.imageUrl} alt={item.description} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="h-36 bg-black/5 dark:bg-white/5 flex items-center justify-center">
          <Icon size={28} className="text-ink/20 dark:text-slate-600" strokeWidth={1.5} />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-2.5">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 ${style.bg} ${style.text}`}>
            <Icon size={11} /> {style.label}
          </span>
          {item.status === "CLAIMED" && (
            <span className="text-xs font-medium text-ink/40 dark:text-slate-500">Claimed</span>
          )}
        </div>

        <p className="text-sm font-medium line-clamp-2 mb-2">{item.description}</p>

        <div className="flex items-center justify-between text-xs text-ink/50 dark:text-slate-500 pt-2 border-t border-black/5 dark:border-white/10">
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {item.location}
          </span>
          <span className="font-mono">{formatDate(item.createdAt)}</span>
        </div>
      </div>
    </motion.div>
  );
}