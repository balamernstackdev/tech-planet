import { useState } from 'react';
import { UploadCloud, X, Loader2, Link as LinkIcon } from 'lucide-react';
import { bannerService } from '../../../../services/bannerService';
import { resolveAssetUrl } from '../../../../utils/assetUrl';

interface BannerImageUploaderProps {
  label: string;
  recommendedSize: string;
  value: string | null;
  onChange: (value: string | null) => void;
}

export function BannerImageUploader({
  label,
  recommendedSize,
  value,
  onChange,
}: BannerImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');

  const inputId = `file-upload-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5MB or smaller.');
      return;
    }

    setIsUploading(true);
    try {
      const uploadedUrl = await bannerService.uploadImage(file);
      onChange(uploadedUrl);
    } catch (err: any) {
      console.error('Banner image upload failed:', err);
      setError(err?.message || 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    setError(null);
    onChange(urlInput.trim());
    setUrlInput('');
  };

  const previewSrc = resolveAssetUrl(value);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-end">
        <label className="text-sm font-semibold text-foreground">{label}</label>
        <span className="text-xs text-muted-foreground">{recommendedSize}</span>
      </div>

      {value ? (
        <div className="relative rounded-xl overflow-hidden border bg-gradient-to-br from-slate-50 to-blue-50 aspect-[16/9] flex items-center justify-center group">
          <img
            src={previewSrc}
            alt={label}
            className="w-full h-full object-contain"
          />
          <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => document.getElementById(inputId)?.click()}
              className="bg-white text-slate-900 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="bg-destructive text-white p-2 rounded-full hover:bg-destructive/90 transition-colors"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg, image/png, image/webp"
            className="hidden"
            onChange={handleFileInput}
          />
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-blue-500 bg-blue-50/50'
              : 'border-border hover:border-blue-400 hover:bg-muted/40'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && document.getElementById(inputId)?.click()}
        >
          <div className="w-11 h-11 rounded-full bg-blue-50 flex items-center justify-center mb-3">
            {isUploading ? (
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            ) : (
              <UploadCloud
                className={`w-5 h-5 ${isDragging ? 'text-blue-600' : 'text-slate-500'}`}
              />
            )}
          </div>
          <p className="text-sm font-medium mb-1">
            {isUploading ? 'Uploading image...' : 'Click or drag image here'}
          </p>
          <p className="text-xs text-muted-foreground">JPG, PNG, WEBP up to 5MB</p>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg, image/png, image/webp"
            className="hidden"
            onChange={handleFileInput}
            disabled={isUploading}
          />
        </div>
      )}

      {/* Optional direct URL input */}
      <div className="flex gap-2 mt-1">
        <div className="relative flex-1">
          <LinkIcon className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste /uploads/banners/... or image URL"
            className="w-full text-xs border rounded-lg pl-8 pr-3 py-2 bg-background"
          />
        </div>
        <button
          type="button"
          onClick={handleApplyUrl}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-muted hover:bg-muted/80 transition-colors"
        >
          Use URL
        </button>
      </div>

      {error && <p className="text-xs text-destructive font-medium">{error}</p>}
    </div>
  );
}
