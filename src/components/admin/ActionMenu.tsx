import { MoreVertical } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export interface ActionMenuItem {
  label: string;
  icon?: any;
  onClick: () => void;
  destructive?: boolean;
}

export function ActionMenu({ items }: { items: ActionMenuItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        className="p-1 rounded-full hover:bg-secondary/20 text-muted-foreground hover:text-foreground transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        <MoreVertical className="h-5 w-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-background rounded-xl shadow-lg border border-border py-1 z-50">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-secondary/10 transition-colors
                  ${item.destructive ? 'text-danger hover:bg-danger/10' : 'text-foreground'}
                `}
                onClick={(e) => {
                  e.stopPropagation();
                  item.onClick();
                  setIsOpen(false);
                }}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
