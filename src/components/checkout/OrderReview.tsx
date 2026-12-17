import { useEffect, useState } from 'react';
import { useCheckout } from '../../store/CheckoutContext';
import { addressService } from '../../services/addressService';
import { checkoutService } from '../../services/checkoutService';
import type { Address } from '../../types/address';
import type { DeliveryMethod } from '../../types/checkout';
import { MapPin, Truck, Edit2 } from 'lucide-react';
import { Button } from '../ui/Button';

export function OrderReview() {
  const { selectedAddressId, deliveryMethodId, setStep } = useCheckout();
  
  const [address, setAddress] = useState<Address | null>(null);
  const [method, setMethod] = useState<DeliveryMethod | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (selectedAddressId) {
        const addresses = await addressService.getAddresses();
        const addr = addresses.find(a => a.id === selectedAddressId);
        if (addr) setAddress(addr);
      }
      if (deliveryMethodId) {
        const methods = await checkoutService.getDeliveryMethods();
        const meth = methods.find(m => m.id === deliveryMethodId);
        if (meth) setMethod(meth);
      }
    };
    fetchDetails();
  }, [selectedAddressId, deliveryMethodId]);

  return (
    <div className="space-y-6">
      <div className="bg-secondary/10 border border-border rounded-xl p-5">
        <div className="flex justify-between items-start mb-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Shipping Address
          </h3>
          <button onClick={() => setStep('ADDRESS')} className="text-accent text-sm flex items-center gap-1 hover:underline">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        
        {address ? (
          <div className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium text-foreground mb-1">{address.fullName}</p>
            <p>{address.addressLine1}</p>
            {address.addressLine2 && <p>{address.addressLine2}</p>}
            <p>{address.city}, {address.state} - {address.pincode}</p>
            <p className="pt-1">Mobile: {address.phone}</p>
          </div>
        ) : (
          <p className="text-sm text-danger">Address not found</p>
        )}
      </div>

      <div className="bg-secondary/10 border border-border rounded-xl p-5">
        <div className="flex justify-between items-start mb-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Truck className="h-4 w-4" /> Delivery Option
          </h3>
          <button onClick={() => setStep('DELIVERY')} className="text-accent text-sm flex items-center gap-1 hover:underline">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        
        {method ? (
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{method.name}</p>
            <p>{method.duration}</p>
          </div>
        ) : (
          <p className="text-sm text-danger">Delivery method not found</p>
        )}
      </div>

      <div className="pt-4 border-t border-border mt-6">
        <Button onClick={() => setStep('PAYMENT')} variant="primary" className="w-full sm:w-auto">
          Proceed to Payment
        </Button>
      </div>
    </div>
  );
}
