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
  LayoutTemplate,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface BannerListRowProps {
  banner: Banner;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Banner['status']) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function BannerListRow({
  banner,
  onEdit,
  onDuplicate,
  onDelete,
  onStatusChange,
  onMoveUp,
  onMoveDown,
}: BannerListRowProps) {
  const imageSrc = resolveAssetUrl(banner.desktopImage);

  return (
    <div className="flex items-center gap-4 p-3 bg-card border rounded-lg hover:shadow-sm transition-all group">
      <div className="flex flex-col gap-1">
        <button
          type="button"
          disabled={!onMoveUp}
          onClick={onMoveUp}
          title="Move up"
          className="p-1 rounded border hover:bg-muted disabled:opacity-30"
        >
          <ArrowUp className="w-3 h-3" />
        </button>
        <button
          type="button"
          disabled={!onMoveDown}
          onClick={onMoveDown}
          title="Move down"
          className="p-1 rounded border hover:bg-muted disabled:opacity-30"
        >
          <ArrowDown className="w-3 h-3" />
        </button>
      </div>

      <div className="w-32 h-16 bg-blue-50 rounded overflow-hidden flex-shrink-0 flex items-center justify-center border">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={banner.altText || banner.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <LayoutTemplate className="w-5 h-5 text-muted-foreground/50" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-foreground truncate pr-4">{banner.name}</h3>
          <BannerStatusBadge status={banner.status} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{banner.placement}</span>
          <span>•</span>
          <span>Order: #{banner.priority}</span>
          {banner.badgeValue && (
            <>
              <span>•</span>
              <span className="px-1.5 py-0.5 rounded bg-yellow-200 text-[#0f1f3d] font-bold">
                {[banner.badgeLabel, banner.badgeValue, banner.badgeSubtext].filter(Boolean).join(' ')}
              </span>
            </>
          )}
          {banner.ctaUrl && (
            <>
              <span>•</span>
              <span className="truncate max-w-[160px]">{banner.ctaUrl}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 pr-2">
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
  );
}
