import { useState, useEffect } from 'react';
import { ProductCard } from '../ui/ProductCard';
import type { Product } from '../../types/product';
import { products as mockProducts } from '../../mocks/products';

interface RelatedProductsProps {
  currentProduct: Product;
}

export function RelatedProducts({ currentProduct }: RelatedProductsProps) {
  const [related, setRelated] = useState<Product[]>([]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    try {
      // In a real app, this would be an API call:
      // const fetched = await productService.getRelatedProducts(currentProduct.id);
      
      const categoryName = typeof currentProduct.category === 'object'
        ? (currentProduct.category as any)?.name
        : currentProduct.category;

      const relatedProducts = mockProducts
        .filter(p => {
          const pCat = typeof p.category === 'object' ? (p.category as any)?.name : p.category;
          return pCat === categoryName && p.id !== currentProduct.id;
        })
        .slice(0, 4);

      // Fallback if not enough in same category
      if (relatedProducts.length < 4) {
        const remaining = 4 - relatedProducts.length;
        const extras = mockProducts
          .filter(p => p.id !== currentProduct.id && !relatedProducts.find(r => r.id === p.id))
          .slice(0, remaining);
        relatedProducts.push(...extras);
      }

      setRelated(relatedProducts);
      setHasError(false);
    } catch (error) {
      console.error("Failed to load related products:", error);
      setHasError(true);
    }
  }, [currentProduct.id, currentProduct.category]);

  if (hasError || related.length === 0) {
    return null; // Fail gracefully without breaking the page
  }

  return (
    <div className="mb-16 border-t border-border pt-12">
      <h2 className="text-2xl font-bold text-foreground mb-6">You May Also Like</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {related.map(p => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
