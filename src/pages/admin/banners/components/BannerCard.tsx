import type { Banner } from '../../../../types/banner';
import { ActionMenu } from '../../../../components/admin/ActionMenu';
import { BannerStatusBadge } from './BannerStatusBadge';
import { resolveAssetUrl } from '../../../../utils/assetUrl';
import {
  Edit,
  Copy,
  Play,
  Pause,
  Trash,
  Clock,
  LayoutTemplate,
  ArrowUp,
  ArrowDown,
  Tag,
} from 'lucide-react';

interface BannerCardProps {
  banner: Banner;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Banner['status']) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function BannerCard({
  banner,
  onEdit,
  onDuplicate,
  onDelete,
  onStatusChange,
  onMoveUp,
  onMoveDown,
}: BannerCardProps) {
  const imageSrc = resolveAssetUrl(banner.desktopImage);

  return (
    <div className="group flex flex-col bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      {/* Image Preview Area */}
      <div className="relative aspect-[16/9] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center overflow-hidden">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={banner.altText || banner.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <span className="text-muted-foreground text-sm flex flex-col items-center gap-2">
            <LayoutTemplate className="w-8 h-8 opacity-50" />
            No image available
          </span>
        )}
        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          <BannerStatusBadge status={banner.status} />
          {banner.badgeValue && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-yellow-300 text-[#0f1f3d] text-[11px] font-extrabold shadow-sm">
              <Tag className="w-3 h-3" />
              {[banner.badgeLabel, banner.badgeValue, banner.badgeSubtext].filter(Boolean).join(' ')}
            </span>
          )}
        </div>
        <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm rounded-md p-1 shadow-sm">
          <ActionMenu
            items={
              [
                { label: 'Edit', icon: Edit, onClick: () => onEdit(banner.id) },
                { label: 'Duplicate', icon: Copy, onClick: () => onDuplicate(banner.id) },
                banner.status !== 'ACTIVE'
                  ? { label: 'Activate', icon: Play, onClick: () => onStatusChange(banner.id, 'ACTIVE') }
                  : null,
                banner.status === 'ACTIVE'
                  ? { label: 'Pause', icon: Pause, onClick: () => onStatusChange(banner.id, 'PAUSED') }
                  : null,
                { label: 'Delete', icon: Trash, destructive: true, onClick: () => onDelete(banner.id) },
              ].filter(Boolean) as any
            }
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 flex flex-col">
        <h3 className="font-semibold text-foreground line-clamp-1" title={banner.name}>
          {banner.name}
        </h3>
        {banner.headline && (
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 mb-3">
            {banner.headline} {banner.highlightTitle ? `· ${banner.highlightTitle}` : ''}
          </p>
        )}

        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-muted-foreground mb-4">
          <div className="flex items-center gap-1.5">
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span className="truncate">{banner.placement}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span className="truncate">Order: #{banner.priority}</span>
          </div>
        </div>

        {/* Footer Reorder & Quick Edit */}
        <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!onMoveUp}
              onClick={onMoveUp}
              title="Move up"
              className="p-1.5 rounded border hover:bg-muted disabled:opacity-35 transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!onMoveDown}
              onClick={onMoveDown}
              title="Move down"
              className="p-1.5 rounded border hover:bg-muted disabled:opacity-35 transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onEdit(banner.id)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Edit Banner →
          </button>
        </div>
      </div>
    </div>
  );
}
