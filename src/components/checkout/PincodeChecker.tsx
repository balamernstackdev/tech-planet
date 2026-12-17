import { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';

import { useCheckout } from '../../store/CheckoutContext';

export function PincodeChecker() {
  const { pincode, pincodeVerified, verifyPincode } = useCheckout();
  
  const [localPincode, setLocalPincode] = useState(pincode || '');
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<{ available: boolean, message: string } | null>(
    pincodeVerified ? { available: true, message: 'Delivery available to this location.' } : null
  );

  const handleCheck = async () => {
    if (localPincode.length !== 6 || !/^\d+$/.test(localPincode)) {
      setResult({ available: false, message: 'Please enter a valid 6-digit pincode.' });
      verifyPincode(localPincode, false);
      return;
    }

    setIsChecking(true);
    setResult(null);
    try {
      // We will just use a setTimeout to mock validation
      await new Promise(r => setTimeout(r, 800));
      setResult({ available: true, message: 'Delivery available to this location.' });
      verifyPincode(localPincode, true);
    } catch (error) {
      setResult({ available: false, message: 'Unable to verify pincode at this time.' });
      verifyPincode(localPincode, false);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="bg-secondary/10 border border-border rounded-xl p-4 mb-6">
      <h3 className="font-bold text-foreground flex items-center gap-2 mb-3">
        <MapPin className="h-4 w-4" /> Check Delivery Availability
      </h3>
      
      <div className="flex gap-2 max-w-sm">
        <input 
          type="text" 
          value={localPincode}
          onChange={(e) => {
            setLocalPincode(e.target.value);
            if (result) setResult(null);
          }}
          placeholder="Enter 6-digit Pincode"
          maxLength={6}
          className="flex-1 bg-background border border-border rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent text-sm"
        />
        <Button variant="outline" size="sm" onClick={handleCheck} disabled={isChecking || localPincode.length < 6}>
          {isChecking ? 'Checking...' : 'Check'}
        </Button>
      </div>

      {result && (
        <div className={`mt-3 flex items-start gap-2 text-sm font-medium ${result.available ? 'text-success' : 'text-danger'}`}>
          {result.available ? <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> : <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
