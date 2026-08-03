import { motion } from "framer-motion";

export default function ChatBubble({ message, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2`}
    >
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-xl2 text-sm ${
          isOwn
            ? "bg-primary text-white rounded-br-sm"
            : "glass rounded-bl-sm"
        }`}
      >
        {!isOwn && (
          <p className="text-[10px] font-medium text-primary mb-0.5">
            {message.sender?.name} · {message.sender?.role}
          </p>
        )}
        <p>{message.message}</p>
      </div>
    </motion.div>
  );
}