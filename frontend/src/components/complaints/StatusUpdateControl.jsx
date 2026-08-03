import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Button from "../common/Button";
import { updateComplaintStatus } from "../../api/complaints.api";
import { useToast } from "../common/Toast";

const NEXT_STATUS = {
  SUBMITTED: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
};

const NEXT_LABEL = {
  SUBMITTED: "Mark as in progress",
  IN_PROGRESS: "Mark as resolved",
};

export default function StatusUpdateControl({ complaint, onUpdated }) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const nextStatus = NEXT_STATUS[complaint.status];
  if (!nextStatus) return null; // RESOLVED / CLOSED / ESCALATED — nothing further here

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const { data } = await updateComplaintStatus(complaint.id, nextStatus);
      onUpdated(data);
      showToast(
        nextStatus === "RESOLVED" ? "Complaint marked resolved" : "Status updated",
        "success"
      );
    } catch (err) {
      showToast(err.response?.data?.message || "Couldn't update status", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-4">
      <Button onClick={handleUpdate} icon={CheckCircle2} loading={loading} className="w-full">
        {NEXT_LABEL[complaint.status]}
      </Button>
    </motion.div>
  );
}