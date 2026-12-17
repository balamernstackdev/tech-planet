import { useState } from 'react';
import type { Banner } from '../../../../types/banner';
import { Smartphone, Monitor } from 'lucide-react';
import { resolveAssetUrl } from '../../../../utils/assetUrl';

interface BannerLivePreviewProps {
  data: Partial<Banner>;
}

export function BannerLivePreview({ data }: BannerLivePreviewProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  const rawImage =
    device === 'desktop' ? data.desktopImage : data.mobileImage || data.desktopImage;
  const imageUrl = resolveAssetUrl(rawImage);

  return (
    <div className="flex flex-col h-full bg-card border rounded-xl overflow-hidden shadow-sm">
      <div className="p-3 border-b bg-muted/50 flex justify-between items-center">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          Live Preview ({device === 'desktop' ? '1920×600 Desktop' : 'Mobile'})
          {!imageUrl && (
            <span className="text-xs font-normal text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
              Upload image to preview
            </span>
          )}
        </h3>
        <div className="flex bg-background border rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            aria-label="Desktop preview"
            className={`p-1.5 rounded-md transition-colors ${
              device === 'desktop'
                ? 'bg-muted shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            aria-label="Mobile preview"
            className={`p-1.5 rounded-md transition-colors ${
              device === 'mobile'
                ? 'bg-muted shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-100/80 p-4 flex items-center justify-center overflow-auto">
        <div
          className={`relative overflow-hidden bg-slate-200 shadow-md transition-all duration-300 ${
            device === 'desktop'
              ? 'w-full aspect-[16/5] rounded-lg'
              : 'w-[340px] aspect-[4/3] rounded-2xl border-4 border-slate-900'
          }`}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={data.altText || 'Banner Preview'}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4">
              <Monitor className="w-8 h-8 mb-1 opacity-40" />
              <p className="text-xs">1920 × 600 banner image</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
