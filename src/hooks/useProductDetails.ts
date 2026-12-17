import { useState, useCallback, useEffect } from 'react';
import type { ProductVariant } from '../types/product';
import { useRecentlyViewed } from './useRecentlyViewed';

export function useProductDetails(product: any) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product?.variants && product.variants.length > 0 ? product.variants[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  const { addRecentlyViewed } = useRecentlyViewed();

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant(null);
    }
    setQuantity(1);
  }, [product?.id]);

  // Derived state (supports both backend Prisma shape and mock Product shape)
  const variantAny = selectedVariant as any;
  const currentPrice = Number(variantAny?.price ?? product?.sellingPrice ?? product?.price ?? 0);
  const currentMrp = Number(variantAny?.mrp ?? product?.mrp ?? 0);
  const currentStock = Number(
    variantAny?.inventory?.quantity ??
    variantAny?.stock ??
    product?.stock ??
    10
  );
  const currentSku = variantAny?.sku || product?.sku || '';
  const discount = currentMrp > currentPrice ? Math.floor(((currentMrp - currentPrice) / currentMrp) * 100) : 0;

  const handleVariantSelect = useCallback((v: ProductVariant) => {
    setSelectedVariant(v);
    setQuantity(1); // reset quantity on variant change
  }, []);

  const handlePincodeCheck = useCallback(() => {
    if (/^\d{6}$/.test(pincode)) {
      setPincodeStatus('valid');
    } else {
      setPincodeStatus('invalid');
    }
  }, [pincode]);

  return {
    selectedVariant,
    quantity,
    setQuantity,
    pincode,
    setPincode,
    pincodeStatus,
    handlePincodeCheck,
    currentPrice,
    currentMrp,
    currentStock,
    currentSku,
    discount,
    handleVariantSelect,
    addRecentlyViewed
  };
}
