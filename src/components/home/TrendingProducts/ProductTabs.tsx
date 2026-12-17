

interface ProductTabsProps {
  tabs: { id: string; label: string }[];
  activeTab: string;
  onChange: (tabId: string) => void;
}

export function ProductTabs({ tabs, activeTab, onChange }: ProductTabsProps) {
  return (
    <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-2">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
              isActive 
                ? 'bg-foreground text-background border-foreground' 
                : 'bg-background text-muted border-border hover:border-accent hover:text-accent'
            }`}
            aria-selected={isActive}
            role="tab"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
