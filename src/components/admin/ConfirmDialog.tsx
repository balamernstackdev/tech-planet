import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ 
  isOpen, title, message, 
  confirmLabel = 'Confirm', 
  cancelLabel = 'Cancel', 
  isDestructive = false,
  onConfirm, onCancel 
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-foreground/50 backdrop-blur-sm transition-opacity" onClick={onCancel}></div>
      <div className="bg-background rounded-2xl shadow-xl border border-border w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-full ${isDestructive ? 'bg-danger/10 text-danger' : 'bg-accent/10 text-accent'}`}>
              <AlertTriangle className="h-6 w-6" />
            </div>
            <button onClick={onCancel} className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-secondary/20">
              <X className="h-5 w-5" />
            </button>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
          <p className="text-muted-foreground">{message}</p>
        </div>
        <div className="px-6 py-4 bg-secondary/10 border-t border-border rounded-b-2xl flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>{cancelLabel}</Button>
          <Button 
            variant="primary" 
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className={isDestructive ? 'bg-danger hover:bg-danger/90 border-danger' : ''}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
