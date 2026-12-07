export function getShortUrlDisplay(shortCode: string, originalShortUrl?: string): string {
  // Configurable public base domain via environment variable VITE_SHORT_URL_BASE
  // Defaults to backend-provided short URL host, or localhost:8000 in local development
  const envBase = import.meta.env.VITE_SHORT_URL_BASE;
  if (envBase) {
    const clean = envBase.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return `${clean}/${shortCode}`;
  }

  if (originalShortUrl) {
    try {
      const parsed = new URL(originalShortUrl);
      return `${parsed.host}/${shortCode}`;
    } catch {
      return `localhost:8000/${shortCode}`;
    }
  }

  return `localhost:8000/${shortCode}`;
}

export function getFullShortUrl(shortCode: string, backendShortUrl?: string): string {
  const envBase = import.meta.env.VITE_SHORT_URL_BASE;
  if (envBase) {
    const prefix = /^https?:\/\//i.test(envBase) ? '' : 'https://';
    const clean = envBase.replace(/\/$/, '');
    return `${prefix}${clean}/${shortCode}`;
  }

  return backendShortUrl || `http://localhost:8000/${shortCode}`;
}
