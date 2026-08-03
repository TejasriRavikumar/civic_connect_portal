import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, AlertCircle } from "lucide-react";
import CategoryPicker from "./CategoryPicker";
import LocationPicker from "./LocationPicker";
import GlassCard from "../common/GlassCard";
import Button from "../common/Button";
import { createComplaint } from "../../api/complaints.api";
import { useToast } from "../common/Toast";
import axiosInstance from "../../api/axiosInstance";

export default function ComplaintForm() {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: routerLocation.state?.category || "",
    location: "",
    latitude: null,
    longitude: null,
  });
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosInstance.get("/departments").then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.category) {
      setError("Please select a category.");
      return;
    }
    if (!departmentId) {
      setError("Please select the responsible department.");
      return;
    }

    setLoading(true);
    try {
      // AI urgency classification isn't wired up on the backend yet —
    // Urgency is now classified server-side by the AI module — don't send a value
      const payload = { ...form, departmentId };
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
      <p className="text-sm text-ink/60 dark:text-slate-400 mb-6">
        Fill in the details below — your complaint routes to the right authority automatically.
      </p>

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
        </div>

        <div>
          <label className="text-xs font-medium text-ink/60 dark:text-slate-400 mb-2 block">
            Responsible department
          </label>
          <select
            required
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow appearance-none"
          >
            <option value="">Select department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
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