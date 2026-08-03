import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import GlassCard from "../components/common/GlassCard";
import ClaimForm from "../components/lostfound/ClaimForm";
import ClaimsReviewList from "../components/lostfound/ClaimsReviewList";
import ExchangeDetailsCard from "../components/lostfound/ExchangeDetailsCard";
import { SkeletonCard } from "../components/common/Skeleton";
import { getItemById, getExchangeDetails } from "../api/lostfound.api";
import { useAuth } from "../context/AuthContext";

export default function LostFoundDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exchangeDetails, setExchangeDetails] = useState(null);

  const fetchItem = () => {
    getItemById(id)
      .then((res) => setItem(res.data))
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  useEffect(() => {
    const approved = item?.claims?.find((c) => c.status === "APPROVED");
    if (approved) {
      getExchangeDetails(approved.id)
        .then((res) => setExchangeDetails(res.data))
        .catch(() => {});
    }
  }, [item]);

  if (loading) return <div className="max-w-2xl mx-auto px-6 py-10"><SkeletonCard /></div>;
  if (!item) return <div className="max-w-2xl mx-auto px-6 py-10 text-sm text-ink/60">Item not found.</div>;

  const isOwner = item.postedById === user?.id;
  const myClaim = !isOwner ? item.claims?.[0] : null;

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 space-y-6">
      <GlassCard hover={false}>
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.description} className="w-full h-56 object-cover rounded-xl mb-4" />
        )}
        <p className="text-sm font-medium mb-3">{item.description}</p>
        <div className="flex items-center gap-4 text-xs text-ink/60 dark:text-slate-400">
          <span className="flex items-center gap-1"><MapPin size={12} /> {item.location}</span>
          <span className="flex items-center gap-1"><Phone size={12} /> {item.contactInfo}</span>
        </div>
      </GlassCard>

      {isOwner && item.claims && (
        <ClaimsReviewList claims={item.claims} onDecided={() => fetchItem()} />
      )}

      {!isOwner && item.status === "OPEN" && !myClaim && (
        <ClaimForm itemId={item.id} onClaimed={() => fetchItem()} />
      )}

      {!isOwner && myClaim && myClaim.status === "PENDING" && (
        <p className="text-sm text-primary font-medium text-center">
          Your claim is pending review from the poster.
        </p>
      )}

      {!isOwner && myClaim && myClaim.status === "REJECTED" && (
        <p className="text-sm text-urgent font-medium text-center">
          Your claim was not approved.
        </p>
      )}

      {exchangeDetails && <ExchangeDetailsCard details={exchangeDetails} />}
    </div>
  );
}