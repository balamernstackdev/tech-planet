import { X } from 'lucide-react';

interface EMIModalProps {
  price: number;
  onClose: () => void;
}

export function EMIModal({ price, onClose }: EMIModalProps) {
  // Mock EMI calculations based on total price
  const emiOptions = [
    { months: 3, amount: Math.ceil((price * 1.03) / 3) },
    { months: 6, amount: Math.ceil((price * 1.06) / 6) },
    { months: 9, amount: Math.ceil((price * 1.09) / 9) },
    { months: 12, amount: Math.ceil((price * 1.12) / 12) },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="relative w-full max-w-md bg-background rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-bold text-lg text-foreground">EMI Options</h3>
          <button 
            onClick={onClose}
            className="p-2 bg-transparent hover:bg-secondary rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5 text-foreground" />
          </button>
        </div>
        
        <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {emiOptions.map(option => (
            <div key={option.months} className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-accent/50 transition-colors">
              <div>
                <div className="font-bold text-foreground mb-1">{option.months} Months</div>
                <div className="text-sm text-muted">Standard EMI</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-foreground">₹{option.amount.toLocaleString('en-IN')}/month</div>
                <div className="text-xs text-muted">Total: ₹{(option.amount * option.months).toLocaleString('en-IN')}</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-4 border-t border-border bg-secondary/30 text-xs text-muted-foreground">
          * Note: This is a placeholder for frontend UI demonstration. Actual financing is subject to terms and approval by your bank.
        </div>
      </div>
    </div>
  );
}
