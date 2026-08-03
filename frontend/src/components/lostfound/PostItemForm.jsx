import { useState } from "react";
import { motion } from "framer-motion";
import { Send, AlertCircle, PackageSearch, PackageCheck } from "lucide-react";
import Button from "../common/Button";
import LocationPicker from "../complaints/LocationPicker";
import { postItem } from "../../api/lostfound.api";
import { useToast } from "../common/Toast";
import ImageUploader from "../common/ImageUploader";

export default function PostItemForm({ onPosted }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    type: "FOUND",
    description: "",
    location: "",
    contactInfo: "",
    imageUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await postItem(form);
      showToast("Item posted", "success");
      onPosted(data);
      setForm({ type: "FOUND", description: "", location: "", contactInfo: "", imageUrl: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't post item. Try again.");
    } finally {
      setLoading(false);
    }
  };

 return (
    <div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 px-4 py-2.5 rounded-xl bg-urgent/10 text-urgent text-sm font-medium flex items-center gap-2"
        >
          <AlertCircle size={15} /> {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/5 dark:bg-white/5">
          {[
            { value: "FOUND", label: "I found this", icon: PackageCheck },
            { value: "LOST", label: "I lost this", icon: PackageSearch },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm({ ...form, type: opt.value })}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                form.type === opt.value
                  ? "bg-white dark:bg-white/10 text-primary shadow-sm"
                  : "text-ink/50 dark:text-slate-400"
              }`}
            >
              <opt.icon size={15} /> {opt.label}
            </button>
          ))}
        </div>

        <textarea
          required
          rows={3}
          placeholder="Describe the item — brand, color, distinguishing features"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
        />

        <LocationPicker
          location={form.location}
          onLocationChange={(location) => setForm({ ...form, location })}
          onCoordsChange={() => {}}
        />

        <input
          required
          placeholder="Contact number"
          value={form.contactInfo}
          onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
        />

       <ImageUploader
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
        />

        <Button type="submit" icon={Send} loading={loading} className="w-full">
          Post item
        </Button>
      </form>
    </div>
  );
}