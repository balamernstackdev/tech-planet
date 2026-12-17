import type { BannerStatus } from '../../../../types/banner';

export function BannerStatusBadge({ status }: { status: BannerStatus }) {
  const getStyles = () => {
    switch (status) {
      case 'ACTIVE': return 'bg-success/10 text-success border-success/20';
      case 'SCHEDULED': return 'bg-info/10 text-info border-info/20';
      case 'DRAFT': return 'bg-muted/10 text-muted-foreground border-border';
      case 'EXPIRED': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'PAUSED': return 'bg-warning/10 text-warning border-warning/20';
      default: return 'bg-muted/10 text-muted-foreground border-border';
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'ACTIVE': return <span className="w-2 h-2 rounded-full bg-success mr-1.5 animate-pulse" />;
      case 'SCHEDULED': return <span className="w-2 h-2 rounded-full bg-info mr-1.5" />;
      case 'DRAFT': return <span className="w-2 h-2 rounded-full bg-muted-foreground mr-1.5" />;
      case 'EXPIRED': return <span className="w-2 h-2 rounded-full bg-destructive mr-1.5" />;
      case 'PAUSED': return <span className="w-2 h-2 rounded-full bg-warning mr-1.5" />;
      default: return null;
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${getStyles()}`}>
      {getIcon()}
      {status}
    </span>
  );
}
