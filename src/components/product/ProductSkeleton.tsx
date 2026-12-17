export function ProductSkeleton() {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-background p-4 shadow-sm animate-pulse">
      {/* Discount/Wishlist badges */}
      <div className="flex justify-between items-start mb-4">
        <div className="h-6 w-12 bg-secondary rounded"></div>
        <div className="h-9 w-9 bg-secondary rounded-full"></div>
      </div>
      
      {/* Image placeholder */}
      <div className="aspect-square w-full bg-secondary/50 rounded-md mb-4"></div>
      
      {/* Brand */}
      <div className="h-3 w-16 bg-secondary rounded mb-2"></div>
      
      {/* Title */}
      <div className="h-5 w-full bg-secondary rounded mb-1"></div>
      <div className="h-5 w-2/3 bg-secondary rounded mb-3"></div>
      
      {/* Rating */}
      <div className="flex items-center gap-2 mb-4">
        <div className="h-4 w-4 bg-secondary rounded-full"></div>
        <div className="h-4 w-8 bg-secondary rounded"></div>
        <div className="h-4 w-12 bg-secondary rounded"></div>
      </div>
      
      {/* Price & Button */}
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex items-baseline gap-2">
          <div className="h-6 w-24 bg-secondary rounded"></div>
          <div className="h-4 w-16 bg-secondary rounded"></div>
        </div>
        <div className="h-10 w-full bg-secondary rounded"></div>
      </div>
    </div>
  );
}
