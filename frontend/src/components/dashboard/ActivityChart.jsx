import { motion } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function ActivityChart({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl2 shadow-soft p-6"
    >
      <h3 className="font-display font-semibold text-sm mb-4">Resolution activity</h3>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0EA773" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0EA773" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#8892A6" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#8892A6" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "none",
              boxShadow: "0 8px 30px rgba(22,27,46,0.12)",
              fontSize: 12,
            }}
          />
          <Area type="monotone" dataKey="resolved" stroke="#0EA773" strokeWidth={2} fill="url(#colorResolved)" />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}