import { Package, CheckCircle, Clock, AlertTriangle, AlertOctagon, XCircle } from 'lucide-react';

interface KPIs {
  total: number;
  active: number;
  draft: number;
  inactive: number;
  lowStock: number;
  outOfStock: number;
}

interface ProductKPIsProps {
  kpis: KPIs | null;
  onSelectFilter: (filter: string) => void;
  activeFilter: string;
}

export function ProductKPIs({ kpis, onSelectFilter, activeFilter }: ProductKPIsProps) {
  if (!kpis) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse h-24 bg-secondary/20 rounded-xl border border-border"></div>
        ))}
      </div>
    );
  }

  const cards = [
    { id: '', label: 'Total Products', count: kpis.total, icon: Package, color: 'text-blue-500' },
    { id: 'ACTIVE', label: 'Active', count: kpis.active, icon: CheckCircle, color: 'text-success' },
    { id: 'DRAFT', label: 'Draft', count: kpis.draft, icon: Clock, color: 'text-warning' },
    { id: 'LOW_STOCK', label: 'Low Stock', count: kpis.lowStock, icon: AlertTriangle, color: 'text-orange-500' },
    { id: 'OUT_OF_STOCK', label: 'Out of Stock', count: kpis.outOfStock, icon: AlertOctagon, color: 'text-danger' },
    { id: 'INACTIVE', label: 'Inactive', count: kpis.inactive, icon: XCircle, color: 'text-muted-foreground' }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;
        return (
          <button
            key={card.label}
            onClick={() => onSelectFilter(card.id)}
            className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all ${
              isActive 
                ? 'border-accent bg-accent/5 ring-1 ring-accent/20 shadow-sm' 
                : 'border-border bg-background hover:bg-secondary/10 hover:border-border/80 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`h-4 w-4 ${card.color}`} />
              <span className="text-xs font-medium text-muted-foreground">{card.label}</span>
            </div>
            <span className="text-2xl font-black text-foreground">{card.count.toLocaleString()}</span>
          </button>
        );
      })}
    </div>
  );
}
