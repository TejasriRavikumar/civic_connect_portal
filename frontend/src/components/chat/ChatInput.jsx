import { useState } from "react";
import { Send } from "lucide-react";
import { motion } from "framer-motion";

export default function ChatInput({ onSend }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 px-4 py-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
      />
      <motion.button
        type="submit"
        whileTap={{ scale: 0.9 }}
        className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 hover:bg-primary-light transition-colors"
      >
        <Send size={16} />
      </motion.button>
    </form>
  );
}