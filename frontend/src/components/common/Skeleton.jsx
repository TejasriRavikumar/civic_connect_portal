export function SkeletonCard() {
  return (
    <div className="glass rounded-xl2 p-6 space-y-4 animate-pulse">
      <div className="h-4 w-1/3 bg-black/10 dark:bg-white/10 rounded-full" />
      <div className="h-3 w-full bg-black/10 dark:bg-white/10 rounded-full" />
      <div className="h-3 w-2/3 bg-black/10 dark:bg-white/10 rounded-full" />
      <div className="flex gap-2 pt-2">
        <div className="h-6 w-16 bg-black/10 dark:bg-white/10 rounded-full" />
        <div className="h-6 w-20 bg-black/10 dark:bg-white/10 rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}