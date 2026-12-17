import { DealProductCard } from "../ui/DealProductCard";

export function DealsSection({ deals }: { deals: any[] }) {
  if (!deals || deals.length === 0) return null;

  return (
    <section className="py-0">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-danger mb-2 flex items-center gap-2">
            🔥 Today's Deals
          </h2>
          <p className="text-muted text-base">
            Limited-time offers on premium technology.
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {deals.map((deal) => (
          <DealProductCard key={deal.id} product={deal} />
        ))}
      </div>
    </section>
  );
}
