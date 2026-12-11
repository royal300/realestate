import { CardSkeleton } from "@/components/PropertyCard";

export default function Loading() {
  return (
    <div className="container-x py-12" aria-busy="true" aria-label="Loading properties">
      <div className="skeleton mb-8 h-10 w-72 rounded-lg" />
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}
      </div>
    </div>
  );
}
