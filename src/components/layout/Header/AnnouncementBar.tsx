import { Truck, RotateCcw, ShieldCheck } from "lucide-react";
import {
  DEFAULT_ANNOUNCEMENT_CONFIG,
  type AnnouncementConfig,
} from "./headerConfig";

interface AnnouncementBarProps {
  config?: Partial<AnnouncementConfig>;
}

export function AnnouncementBar({ config }: AnnouncementBarProps) {
  const mergedConfig: AnnouncementConfig = {
    ...DEFAULT_ANNOUNCEMENT_CONFIG,
    ...config,
    rightItems: config?.rightItems ?? DEFAULT_ANNOUNCEMENT_CONFIG.rightItems,
  };

  if (mergedConfig.enabled === false) return null;

  return (
    <div
      role="region"
      aria-label="Store announcements"
      className="bg-[#0B1E3B] text-slate-100 border-b border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6 h-8 flex items-center justify-center sm:justify-between text-[11px] sm:text-xs font-medium tracking-wide">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <Truck className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <span className="truncate">{mergedConfig.leftMessage}</span>
        </div>

        <div className="hidden sm:flex items-center gap-3 md:gap-4 shrink-0 text-slate-200">
          {mergedConfig.rightItems.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-3 md:gap-4">
              {idx > 0 && (
                <span className="h-3 w-px bg-white/20" aria-hidden="true" />
              )}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                {item.icon === "returns" ? (
                  <RotateCcw className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
