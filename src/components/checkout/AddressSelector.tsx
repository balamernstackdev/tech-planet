import { useState, useEffect } from 'react';
import { MapPin, Plus, CheckCircle2, Edit2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { addressService } from '../../services/addressService';
import type { Address } from '../../types/address';
import { useCheckout } from '../../store/CheckoutContext';
import { AddressForm } from './AddressForm';

export function AddressSelector() {
  const { selectedAddressId, setAddress, setStep } = useCheckout();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const data = await addressService.getAddresses();
      setAddresses(data);
      if (!selectedAddressId && data.length > 0) {
        // Auto-select default or first address
        const defaultAddr = data.find(a => a.isDefault) || data[0];
        setAddress(defaultAddr.id);
      }
    } catch (error) {
      console.error("Failed to load addresses", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = (addr: Address, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAddress(addr);
    setShowForm(true);
  };

  const onFormSuccess = () => {
    setShowForm(false);
    setEditingAddress(null);
    fetchAddresses();
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-32 bg-secondary/20 rounded-xl"></div>
        <div className="h-32 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="border border-border rounded-xl p-6 bg-background">
        <h3 className="font-bold text-lg mb-4">{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
        <AddressForm 
          initialData={editingAddress || undefined} 
          onCancel={() => { setShowForm(false); setEditingAddress(null); }} 
          onSuccess={onFormSuccess} 
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {addresses.length === 0 ? (
        <div className="text-center py-8 border border-border rounded-xl border-dashed">
          <MapPin className="h-8 w-8 text-muted mx-auto mb-2" />
          <p className="text-muted-foreground mb-4">You don't have any saved addresses.</p>
          <Button onClick={() => setShowForm(true)}>Add New Address</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => {
            const isSelected = selectedAddressId === addr.id;
            return (
              <div 
                key={addr.id}
                onClick={() => setAddress(addr.id)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50'
                }`}
              >
                <div className="flex gap-4">
                  <div className="mt-1">
                    <div className={`h-5 w-5 rounded-full flex items-center justify-center border ${
                      isSelected ? 'border-accent bg-accent text-white' : 'border-muted-foreground'
                    }`}>
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-secondary text-foreground text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                          {addr.type}
                        </span>
                        <h4 className="font-bold text-foreground">{addr.fullName}</h4>
                      </div>
                      <button 
                        onClick={(e) => handleEdit(addr, e)}
                        className="text-sm text-accent hover:underline flex items-center gap-1"
                      >
                        <Edit2 className="h-3 w-3" /> Edit
                      </button>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      <p>{addr.addressLine1}</p>
                      {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                      <p>{addr.city}, {addr.state} - <span className="font-medium text-foreground">{addr.pincode}</span></p>
                      <p className="pt-1">Mobile: <span className="font-medium text-foreground">{addr.phone}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 text-accent font-medium hover:underline py-2"
          >
            <Plus className="h-4 w-4" /> Add New Address
          </button>
        </div>
      )}

      {selectedAddressId && (
        <div className="pt-4 border-t border-border mt-6">
          <Button onClick={() => setStep('DELIVERY')} variant="primary" className="w-full sm:w-auto">
            Deliver Here
          </Button>
        </div>
      )}
    </div>
  );
}
