export function ProductCardSkeleton() {
  return (
    <div className="relative flex flex-col rounded-lg border border-border bg-background p-4 shadow-sm animate-pulse h-[380px]">
      {/* Image skeleton */}
      <div className="w-full aspect-square bg-secondary/50 rounded-md mb-4" />
      
      {/* Content skeleton */}
      <div className="flex flex-col flex-1">
        {/* Brand */}
        <div className="h-3 w-16 bg-secondary/50 rounded mb-2" />
        {/* Title (2 lines) */}
        <div className="h-4 w-full bg-secondary/50 rounded mb-1" />
        <div className="h-4 w-3/4 bg-secondary/50 rounded mb-3" />
        
        {/* Rating */}
        <div className="flex gap-2 mb-4">
          <div className="h-4 w-4 bg-secondary/50 rounded-full" />
          <div className="h-4 w-12 bg-secondary/50 rounded" />
        </div>
        
        {/* Price & Action */}
        <div className="mt-auto flex flex-col gap-3">
          <div className="h-6 w-24 bg-secondary/50 rounded" />
          <div className="h-10 w-full bg-secondary/50 rounded-md" />
        </div>
      </div>
    </div>
  );
}
