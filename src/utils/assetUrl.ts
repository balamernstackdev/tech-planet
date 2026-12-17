const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

function getServerOrigin(): string {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return 'http://localhost:5000';
  }
}

const SERVER_ORIGIN = getServerOrigin();

/**
 * Resolves relative server upload paths (e.g. `/uploads/banners/...`) to the backend origin,
 * while preserving absolute URLs (`http://`, `https://`, `data:`, `blob:`).
 */
export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `${SERVER_ORIGIN}${trimmed}`;
  }
  return trimmed;
}
