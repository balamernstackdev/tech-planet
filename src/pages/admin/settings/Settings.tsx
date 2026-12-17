import { Save } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export function Settings() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-border">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Store Settings</h1>
        <Button variant="primary" className="flex items-center gap-2">
          <Save className="h-4 w-4" /> Save Changes
        </Button>
      </div>

      <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-lg text-foreground mb-4">General Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Store Name</label>
            <input type="text" defaultValue="AGY E-commerce" className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Currency</label>
            <input type="text" defaultValue="INR (₹)" disabled className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Standard GST %</label>
            <input type="number" defaultValue={18} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}
