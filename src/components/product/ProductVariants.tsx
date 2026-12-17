import type { ProductVariant } from '../../types/product';
import { useMemo } from 'react';

interface ProductVariantsProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onVariantSelect: (variant: ProductVariant) => void;
}

export function ProductVariants({ variants, selectedVariantId, onVariantSelect }: ProductVariantsProps) {
  // Group variants by their attributes
  // e.g. { "RAM": ["8GB", "16GB"], "Storage": ["256GB", "512GB"] }
  const attributes = useMemo(() => {
    const attrs: Record<string, Set<string>> = {};
    if (!Array.isArray(variants)) return attrs;
    variants.forEach(variant => {
      if (!variant?.attributes || typeof variant.attributes !== 'object') return;
      Object.entries(variant.attributes).forEach(([key, value]) => {
        if (!attrs[key]) attrs[key] = new Set();
        attrs[key].add(String(value));
      });
    });
    
    const result: Record<string, string[]> = {};
    Object.keys(attrs).forEach(key => {
      result[key] = Array.from(attrs[key]);
    });
    return result;
  }, [variants]);

  if (!Array.isArray(variants) || variants.length === 0 || Object.keys(attributes).length === 0) {
    return null;
  }

  const selectedVariant = variants.find(v => v.id === selectedVariantId) || variants[0];
  const currentSelections: Record<string, string> = selectedVariant?.attributes || {};

  const handleAttributeSelect = (attributeName: string, value: string) => {
    const newSelections = { ...currentSelections, [attributeName]: value };
    
    // Find the variant that matches the new selections
    const nextVariant = variants.find(v => {
      const vAttrs = v?.attributes || {};
      return Object.entries(newSelections).every(([key, val]) => vAttrs[key] === val);
    });

    if (nextVariant) {
      onVariantSelect(nextVariant);
    } else {
      const fallbackVariant = variants.find(v => (v?.attributes || {})[attributeName] === value);
      if (fallbackVariant) {
        onVariantSelect(fallbackVariant);
      }
    }
  };

  // Helper to check if a specific combination is available (to disable options if needed)
  const isOptionAvailable = (attributeName: string, value: string) => {
    const testSelections = { ...currentSelections, [attributeName]: value };
    return variants.some(v => {
      const vAttrs = v?.attributes || {};
      return Object.entries(testSelections).every(([key, val]) => vAttrs[key] === val);
    });
  };

  return (
    <div className="space-y-6">
      {Object.entries(attributes).map(([attrName, options]) => (
        <div key={attrName} className="space-y-3">
          <h3 className="font-medium text-foreground">{attrName}</h3>
          <div className="flex flex-wrap gap-3">
            {options.map((option: string) => {
              const isSelected = currentSelections[attrName] === option;
              const isAvailable = isOptionAvailable(attrName, option);
              
              return (
                <button
                  key={option}
                  onClick={() => handleAttributeSelect(attrName, option)}
                  disabled={!isAvailable && !isSelected}
                  className={`
                    px-4 py-2 rounded-md border text-sm font-medium transition-all
                    ${isSelected 
                      ? 'border-accent bg-accent/5 text-accent ring-1 ring-accent' 
                      : isAvailable 
                        ? 'border-border bg-background text-foreground hover:border-accent/50 hover:bg-secondary'
                        : 'border-border/50 bg-secondary/30 text-muted cursor-not-allowed opacity-50'
                    }
                  `}
                >
                  {option}
                  {isSelected && (
                    <span className="ml-2 inline-block">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
