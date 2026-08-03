import { PackageOpen } from "lucide-react";
import ItemCard from "./ItemCard";
import EmptyState from "../common/EmptyState";
import { SkeletonGrid } from "../common/Skeleton";

export default function ItemGrid({ items, loading }) {
  if (loading) return <SkeletonGrid count={6} />;

  if (!items?.length) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="Nothing here yet"
        description="Posted lost or found items will show up in this list."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
      {items.map((item, i) => (
        <ItemCard key={item.id} item={item} delay={i * 0.04} />
      ))}
    </div>
  );
}