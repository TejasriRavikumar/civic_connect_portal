import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Handshake } from "lucide-react";

export default function ExchangeDetailsCard({ details }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-5 border border-resolved/20"
    >
      <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2 text-resolved">
        <Handshake size={16} /> Claim approved — coordinate the handover
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-ink/50 dark:text-slate-400 mb-2">Item holder</p>
          <p className="text-sm font-medium mb-1">{details.finder.name}</p>
          <p className="text-xs text-ink/60 dark:text-slate-400 flex items-center gap-1.5 mb-1">
            <Phone size={12} /> {details.finder.phone || "Not provided"}
          </p>
          <p className="text-xs text-ink/60 dark:text-slate-400 flex items-center gap-1.5">
            <Mail size={12} /> {details.finder.email}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-ink/50 dark:text-slate-400 mb-2">Claimant</p>
          <p className="text-sm font-medium mb-1">{details.claimant.name}</p>
          <p className="text-xs text-ink/60 dark:text-slate-400 flex items-center gap-1.5 mb-1">
            <Phone size={12} /> {details.claimant.phone || "Not provided"}
          </p>
          <p className="text-xs text-ink/60 dark:text-slate-400 flex items-center gap-1.5">
            <Mail size={12} /> {details.claimant.email}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10 text-xs text-ink/60 dark:text-slate-400 flex items-center gap-1.5">
        <MapPin size={12} /> Suggested meeting reference: {details.itemLocation}
      </div>
    </motion.div>
  );
}