export function ProductDetailsSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-64 bg-secondary rounded mb-8"></div>
      
      <div className="flex flex-col lg:flex-row gap-12 mb-16">
        {/* Gallery Skeleton */}
        <div className="w-full lg:w-[55%] flex flex-col md:flex-row-reverse gap-4">
          <div className="flex-1 aspect-square md:aspect-auto md:h-[500px] lg:h-[600px] bg-secondary rounded-xl"></div>
          <div className="flex md:flex-col gap-3 overflow-hidden md:w-24 lg:w-28 flex-shrink-0">
            {[1, 2, 3, 4].map(i => <div key={i} className="aspect-square w-20 md:w-full rounded-lg bg-secondary"></div>)}
          </div>
        </div>
        
        {/* Info Skeleton */}
        <div className="w-full lg:w-[45%] flex flex-col gap-6">
          <div>
            <div className="h-4 w-24 bg-secondary rounded mb-3"></div>
            <div className="h-10 w-3/4 bg-secondary rounded mb-4"></div>
            <div className="h-5 w-48 bg-secondary rounded"></div>
          </div>
          
          <div className="h-12 w-64 bg-secondary rounded"></div>
          
          <div className="h-px w-full bg-border"></div>
          
          <div className="space-y-4">
            <div className="h-5 w-32 bg-secondary rounded"></div>
            <div className="flex gap-3">
              <div className="h-10 w-24 bg-secondary rounded"></div>
              <div className="h-10 w-24 bg-secondary rounded"></div>
            </div>
          </div>
          
          <div className="h-5 w-32 bg-secondary rounded"></div>
          
          <div className="flex gap-4">
            <div className="h-12 w-32 bg-secondary rounded"></div>
            <div className="h-12 flex-1 bg-secondary rounded"></div>
            <div className="h-12 flex-1 bg-secondary rounded"></div>
          </div>
        </div>
      </div>
      
      {/* Sections Skeleton */}
      <div className="space-y-16">
        {/* Skeleton Section 1 */}
        <div className="space-y-6">
          <div className="h-8 w-48 bg-secondary rounded"></div>
          <div className="h-32 w-full bg-secondary/50 rounded-xl"></div>
        </div>
        
        {/* Skeleton Section 2 */}
        <div className="space-y-6">
          <div className="h-8 w-48 bg-secondary rounded"></div>
          <div className="h-4 w-full bg-secondary rounded"></div>
          <div className="h-4 w-5/6 bg-secondary rounded"></div>
          <div className="h-4 w-4/6 bg-secondary rounded"></div>
        </div>
      </div>
    </div>
  );
}
