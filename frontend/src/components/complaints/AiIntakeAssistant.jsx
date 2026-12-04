import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Mic, MicOff, Send, Loader2, Volume2 } from "lucide-react";
import Modal from "../common/Modal";
import { sendIntakeMessage } from "../../api/ai.api";
import { useSpeech } from "../../hooks/useSpeech";
import { useLanguage } from "../../context/LanguageContext";

const OPENING_MESSAGE = "Tell me what happened — you can type or press the microphone to speak.";

export default function AiIntakeAssistant({ open, onClose, onComplete }) {
  const { language } = useLanguage();
  const { supported, listening, startListening, stopListening, speak } = useSpeech(language);

  const [conversation, setConversation] = useState([{ role: "assistant", text: OPENING_MESSAGE }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conversation]);

  // Reset conversation each time the modal is freshly opened
  useEffect(() => {
    if (open) {
      setConversation([{ role: "assistant", text: OPENING_MESSAGE }]);
      setInput("");
    }
  }, [open]);

  const handleSend = async (text) => {
    if (!text.trim() || loading) return;
    const updated = [...conversation, { role: "user", text: text.trim() }];
    setConversation(updated);
    setInput("");
    setLoading(true);

    try {
      const { data } = await sendIntakeMessage(updated);
      const withReply = [...updated, { role: "assistant", text: data.reply }];
      setConversation(withReply);
      speak(data.reply);

      if (data.done) {
        setTimeout(() => {
          onComplete({ title: data.title, description: data.description, category: data.category });
        }, 900);
      }
    } catch (err) {
      setConversation([
        ...updated,
        { role: "assistant", text: "Something went wrong. Please try typing your complaint directly instead." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMicClick = () => {
    if (listening) {
      stopListening();
      return;
    }
    startListening((text) => handleSend(text));
  };

  return (
    <Modal open={open} onClose={onClose} title="Report by conversation">
      <div className="flex flex-col h-[420px]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 space-y-2 mb-3">
          {conversation.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-xl2 text-sm ${
                  msg.role === "user" ? "bg-primary text-white rounded-br-sm" : "glass rounded-bl-sm"
                }`}
              >
                {msg.role === "assistant" && (
                  <Sparkles size={12} className="inline mr-1.5 text-primary" />
                )}
                {msg.text}
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex items-center gap-1.5 text-xs text-ink/40 px-2">
              <Loader2 size={12} className="animate-spin" /> Thinking...
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10">
          {supported && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleMicClick}
              disabled={loading}
              className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                listening ? "bg-urgent text-white animate-pulse" : "glass hover:bg-white/80 dark:hover:bg-white/10"
              }`}
              aria-label={listening ? "Stop listening" : "Start speaking"}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
            </motion.button>
          )}

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
            placeholder={listening ? "Listening..." : "Type your answer..."}
            disabled={loading || listening}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow disabled:opacity-60"
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSend(input)}
            disabled={loading || !input.trim()}
            className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 hover:bg-primary-light transition-colors disabled:opacity-40"
          >
            <Send size={16} />
          </motion.button>
        </div>

        {!supported && (
          <p className="text-[11px] text-ink/40 dark:text-slate-500 mt-2 flex items-center gap-1">
            <Volume2 size={11} /> Voice input isn't supported in this browser — typing works fine.
          </p>
        )}
      </div>
    </Modal>
  );
}