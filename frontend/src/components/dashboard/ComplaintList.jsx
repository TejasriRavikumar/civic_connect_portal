import { FileText } from "lucide-react";
import ComplaintCard from "./ComplaintCard";
import EmptyState from "../common/EmptyState";
import { SkeletonGrid } from "../common/Skeleton";
import { useLanguage } from "../../context/LanguageContext";

export default function ComplaintList({ complaints, loading, emptyTitle, emptyDescription }) {
  const { t } = useLanguage();

  if (loading) return <SkeletonGrid count={3} />;

  if (!complaints?.length) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle || t("complaint.noComplaintsTitle")}
        description={emptyDescription || t("complaint.noComplaintsDesc")}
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