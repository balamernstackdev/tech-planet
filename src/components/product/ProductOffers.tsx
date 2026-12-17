import { Tag, CreditCard, Gift } from 'lucide-react';

export interface Offer {
  id: string;
  type: 'bank' | 'payment' | 'special';
  title: string;
  description: string;
}

export function ProductOffers({ offers }: { offers: Offer[] }) {
  if (!offers || offers.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'bank': return <CreditCard className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />;
      case 'special': return <Gift className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />;
      default: return <Tag className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />;
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="font-bold text-foreground">Available Offers</h3>
      <div className="flex flex-col gap-3">
        {offers.map(offer => (
          <div key={offer.id} className="group flex items-start gap-3 p-4 rounded-xl border border-border/60 bg-gradient-to-br from-background to-secondary/10 hover:shadow-md hover:border-accent/40 transition-all duration-300">
            <div className="p-2 bg-secondary/30 rounded-lg group-hover:scale-110 transition-transform duration-300">
              {getIcon(offer.type)}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors duration-300">{offer.title}</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{offer.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
