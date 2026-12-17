import { useCheckout } from '../../store/CheckoutContext';
import { Check } from 'lucide-react';
import type { CheckoutStep } from '../../types/checkout';

const STEPS: { id: CheckoutStep, label: string }[] = [
  { id: 'ADDRESS', label: 'Address' },
  { id: 'DELIVERY', label: 'Delivery' },
  { id: 'REVIEW', label: 'Review' },
  { id: 'PAYMENT', label: 'Payment' }
];

export function CheckoutStepper() {
  const { currentStep, setStep } = useCheckout();
  
  const currentIndex = STEPS.findIndex(s => s.id === currentStep);

  return (
    <div className="w-full py-4 mb-6">
      {/* Mobile Stepper */}
      <div className="sm:hidden flex items-center justify-between bg-secondary/10 px-4 py-3 rounded-lg border border-border">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
            Step {currentIndex + 1} of {STEPS.length}
          </p>
          <p className="text-sm font-bold text-foreground">
            {STEPS[currentIndex]?.label}
          </p>
        </div>
        <div className="flex gap-1">
          {STEPS.map((step, idx) => (
            <div 
              key={step.id} 
              className={`h-1.5 w-6 rounded-full transition-all ${
                idx <= currentIndex ? 'bg-accent' : 'bg-secondary'
              }`} 
            />
          ))}
        </div>
      </div>

      {/* Desktop Stepper */}
      <div className="hidden sm:flex items-center justify-between relative max-w-3xl mx-auto">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-secondary -translate-y-1/2 z-0" />
        
        {/* Active Progress Bar */}
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-accent -translate-y-1/2 z-0 transition-all duration-300"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isFuture = idx > currentIndex;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
              <button
                onClick={() => isCompleted && setStep(step.id)}
                disabled={isFuture || isCurrent}
                className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCompleted ? 'bg-accent border-accent text-white cursor-pointer hover:bg-accent/90' 
                  : isCurrent ? 'bg-background border-accent text-accent ring-4 ring-accent/10'
                  : 'bg-background border-border text-muted-foreground cursor-not-allowed'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
              </button>
              <span className={`text-xs font-bold ${
                isCurrent ? 'text-accent' 
                : isCompleted ? 'text-foreground' 
                : 'text-muted-foreground'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
