import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PlusCircle } from "lucide-react";
import ItemGrid from "../components/lostfound/ItemGrid";
import PostItemForm from "../components/lostfound/PostItemForm";
import Modal from "../components/common/Modal";
import FloatingActionButton from "../components/common/FloatingActionButton";
import { listItems } from "../api/lostfound.api";

const FILTERS = [
  { key: "", label: "All" },
  { key: "LOST", label: "Lost" },
  { key: "FOUND", label: "Found" },
];

export default function LostFound() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [showForm, setShowForm] = useState(false);

  const fetchItems = (type) => {
    setLoading(true);
    listItems(type ? { type } : {})
      .then((res) => setItems(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems(filter);
  }, [filter]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 pb-28">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="font-display font-semibold text-2xl mb-1">Lost & Found</h1>
        <p className="text-sm text-ink/60 dark:text-slate-400">
          Browse recovered items or check if someone's reported yours.
        </p>
      </motion.div>

      <div className="flex gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === f.key
                ? "bg-primary text-white"
                : "glass text-ink/60 dark:text-slate-400 hover:bg-white/80"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ItemGrid items={items} loading={loading} />

      <FloatingActionButton onClick={() => setShowForm(true)} icon={PlusCircle} label="Post item" />

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Post an item">
        <PostItemForm
          onPosted={(item) => {
            setItems((prev) => [item, ...prev]);
            setShowForm(false);
          }}
        />
      </Modal>
    </div>
  );
}