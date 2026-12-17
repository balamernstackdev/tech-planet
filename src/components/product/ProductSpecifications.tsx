import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ProductSpecificationGroup } from '../../types/product';

interface ProductSpecificationsProps {
  specifications: ProductSpecificationGroup[];
}

export function ProductSpecifications({ specifications }: ProductSpecificationsProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});

  if (!specifications || specifications.length === 0) {
    return <div className="text-muted italic py-8 text-center">No specifications available.</div>;
  }

  const toggleGroup = (index: number) => {
    setExpandedGroups(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="space-y-4 md:space-y-8 max-w-4xl">
      {specifications.map((group, index) => {
        const isExpanded = expandedGroups[index] ?? true; // default to expanded on desktop, can be managed better with a resize hook but for now true

        return (
          <div key={index} className="border border-border/50 md:border-none rounded-lg md:rounded-none overflow-hidden">
            {/* Mobile Accordion Header */}
            <button 
              className="w-full flex items-center justify-between p-4 md:p-0 md:pb-2 md:border-b md:border-border text-left bg-secondary/10 md:bg-transparent hover:bg-secondary/30 md:hover:bg-transparent transition-colors"
              onClick={() => toggleGroup(index)}
            >
              <h3 className="text-base md:text-lg font-bold text-foreground">{group.title}</h3>
              <div className="md:hidden">
                {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </div>
            </button>
            
            {/* Content */}
            <div className={`p-4 md:p-0 md:pt-4 ${isExpanded ? 'block' : 'hidden md:block'}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8">
                {(Array.isArray(group?.specifications) ? group.specifications : []).map((spec, sIdx) => (
                  <div key={sIdx} className="flex flex-col md:flex-row md:items-start py-2 border-b border-border/30 md:border-none last:border-0">
                    <span className="text-muted md:w-1/3 font-medium mb-1 md:mb-0 text-sm md:text-base">{spec.label}</span>
                    <span className="text-foreground md:w-2/3 text-sm md:text-base">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
