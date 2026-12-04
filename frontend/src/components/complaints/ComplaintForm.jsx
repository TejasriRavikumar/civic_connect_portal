import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, AlertCircle, Sparkles } from "lucide-react";
import CategoryPicker from "./CategoryPicker";
import LocationPicker from "./LocationPicker";
import AiIntakeAssistant from "./AiIntakeAssistant";
import GlassCard from "../common/GlassCard";
import Button from "../common/Button";
import { createComplaint } from "../../api/complaints.api";
import { useToast } from "../common/Toast";
import axiosInstance from "../../api/axiosInstance";

export default function ComplaintForm({ prefill }) {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: prefill?.title || "",
    description: prefill?.description || "",
    category: prefill?.category || routerLocation.state?.category || "",
    location: "",
    latitude: null,
    longitude: null,
  });
  const [showAssistant, setShowAssistant] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefill) {
      setForm((f) => ({ ...f, ...prefill }));
    }
  }, [prefill]);

  useEffect(() => {
    axiosInstance.get("/departments").then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  // Category and department share the same name in your seed data (Municipal, Police, etc.)
  // so selecting a category resolves the matching department automatically — no second picker needed.
  const resolvedDepartment = departments.find((d) => d.name === form.category);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.category) {
      setError("Please select a category.");
      return;
    }
    if (!resolvedDepartment) {
      setError("No matching department found for this category. Contact support.");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form, departmentId: resolvedDepartment.id };
      const { data } = await createComplaint(payload);
      showToast("Complaint submitted", "success");
      navigate(`/complaints/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't submit your complaint. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard hover={false} className="max-w-2xl mx-auto">
      <h2 className="font-display font-semibold text-xl mb-1">Report an issue</h2>
      <p className="text-sm text-ink/60 dark:text-slate-400 mb-5">
        Fill in the details below — your complaint routes to the right authority automatically.
      </p>

      <button
        type="button"
        onClick={() => setShowAssistant(true)}
        className="w-full mb-5 flex items-center gap-3 p-4 rounded-xl2 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/40 transition-colors text-left"
      >
        <div className="h-9 w-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-primary">Speak or chat instead</p>
          <p className="text-xs text-ink/50 dark:text-slate-400">
            For emergencies, or if filling the form is difficult — describe it conversationally.
          </p>
        </div>
      </button>

      <AiIntakeAssistant
        open={showAssistant}
        onClose={() => setShowAssistant(false)}
        onComplete={(draft) => {
          setForm((f) => ({ ...f, ...draft }));
          setShowAssistant(false);
        }}
      />

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 px-4 py-2.5 rounded-xl bg-urgent/10 text-urgent text-sm font-medium flex items-center gap-2"
        >
          <AlertCircle size={15} /> {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-2 block">
            Category
          </label>
          <CategoryPicker
            value={form.category}
            onChange={(category) => setForm({ ...form, category })}
          />
          {form.category && resolvedDepartment && (
            <p className="text-xs text-ink/50 dark:text-slate-500 mt-2">
              Routes to: <span className="font-medium text-primary">{resolvedDepartment.name}</span>
            </p>
          )}
        </div>

        <div>
          <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-2 block">
            Title
          </label>
          <input
            required
            placeholder="Brief summary of the issue"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-2 block">
            Description
          </label>
          <textarea
            required
            rows={4}
            placeholder="Describe what happened, when, and any other relevant details"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-2 block">
            Location
          </label>
          <LocationPicker
            location={form.location}
            onLocationChange={(location) => setForm({ ...form, location })}
            onCoordsChange={(latitude, longitude) => setForm({ ...form, latitude, longitude })}
          />
        </div>

        <Button type="submit" icon={Send} loading={loading} className="w-full">
          Submit complaint
        </Button>
      </form>
    </GlassCard>
  );
}