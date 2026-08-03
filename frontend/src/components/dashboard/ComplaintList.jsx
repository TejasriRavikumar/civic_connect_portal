import { FileText } from "lucide-react";
import ComplaintCard from "./ComplaintCard";
import EmptyState from "../common/EmptyState";
import { SkeletonGrid } from "../common/Skeleton";

export default function ComplaintList({ complaints, loading }) {
  if (loading) return <SkeletonGrid count={3} />;

  if (!complaints?.length) {
    return (
      <EmptyState
        icon={FileText}
        title="No complaints yet"
        description="Once you report an issue, you'll be able to track its progress here."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {complaints.map((c, i) => (
        <ComplaintCard key={c.id} complaint={c} delay={i * 0.05} />
      ))}
    </div>
  );
}