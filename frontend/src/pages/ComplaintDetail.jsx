import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ComplaintTrackerCard from "../components/complaints/ComplaintTrackerCard";
import ChatWindow from "../components/chat/ChatWindow";
import { SkeletonCard } from "../components/common/Skeleton";
import { getComplaintById } from "../api/complaints.api";

export default function ComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplaintById(id)
      .then((res) => setComplaint(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {loading ? <SkeletonCard /> : complaint && <ComplaintTrackerCard complaint={complaint} onUpdated={setComplaint} />}
      {!loading && complaint && <ChatWindow complaintId={id} />}
    </div>
  );
}