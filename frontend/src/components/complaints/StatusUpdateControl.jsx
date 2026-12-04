import { useState } from "react";
import { motion } from "framer-motion";
import { PlayCircle } from "lucide-react";
import Button from "../common/Button";
import { updateComplaintStatus } from "../../api/complaints.api";
import { useToast } from "../common/Toast";

export default function StatusUpdateControl({ complaint, onUpdated }) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  if (complaint.status !== "SUBMITTED") return null;

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const { data } = await updateComplaintStatus(complaint.id, "IN_PROGRESS");
      onUpdated(data);
      showToast("Status updated", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't update status", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-4">
      <Button onClick={handleUpdate} icon={PlayCircle} loading={loading} className="w-full">
        Mark as in progress
      </Button>
    </motion.div>
  );
}