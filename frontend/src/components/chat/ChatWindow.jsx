import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import ChatBubble from "./ChatBubble";
import ChatInput from "./ChatInput";
import EmptyState from "../common/EmptyState";
import { getChatHistory } from "../../api/chat.api";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../hooks/useSocket";
import { Sparkles, Loader2 } from "lucide-react";
import { getComplaintSummary } from "../../api/ai.api";
import AiSummaryCard from "./AiSummaryCard";
import { useToast } from "../common/Toast";

export default function ChatWindow({ complaintId }) {
  const { user } = useAuth();
  const socketRef = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    getChatHistory(complaintId)
      .then((res) => setMessages(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [complaintId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit("join_complaint", complaintId);
    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("receive_message");
    };
  }, [complaintId, socketRef]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const { showToast } = useToast();
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);

  const handleSummarize = async () => {
    setSummarizing(true);
    try {
      const { data } = await getComplaintSummary(complaintId);
      setSummary(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't generate summary", "error");
    } finally {
      setSummarizing(false);
    }
  };

 const handleSend = (text) => {
    socketRef.current?.emit("send_message", {
      complaintId,
      message: text,
    });
  };

  return (
    <div className="glass rounded-xl2 shadow-soft p-5 flex flex-col h-[420px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-sm flex items-center gap-2">
          <MessageCircle size={16} className="text-primary" /> Conversation
        </h3>
        {user.role === "AUTHORITY" && (
          <button
            onClick={handleSummarize}
            disabled={summarizing || messages.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-40 disabled:no-underline"
          >
            {summarizing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
            {summarizing ? "Generating..." : "AI summary"}
          </button>
        )}
      </div>

      {summary && (
        <div className="mb-3">
          <AiSummaryCard report={summary} />
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1">
        {loading ? (
          <div className="h-full flex items-center justify-center text-xs text-ink/40">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title="No messages yet"
            description="Start the conversation with the assigned authority."
          />
        ) : (
          messages.map((m) => (
            <ChatBubble key={m.id} message={m} isOwn={m.senderId === user.id} />
          ))
        )}
      </div>

      <ChatInput onSend={handleSend} />
    </div>
  );
}