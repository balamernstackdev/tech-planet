

export function BrandCardSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center p-6 bg-background rounded-[20px] border border-border animate-pulse h-[160px]">
      <div className="w-20 h-20 bg-secondary rounded-full mb-4"></div>
      <div className="w-24 h-4 bg-secondary rounded mb-2"></div>
      <div className="w-16 h-3 bg-secondary/50 rounded"></div>
    </div>
  );
}
