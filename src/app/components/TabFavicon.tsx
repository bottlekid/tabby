import { useState } from 'react';
import { Globe } from 'lucide-react';

/**
 * TabFavicon — renders real site favicons using Google's public favicon service.
 *
 * Chrome Extension Reality:
 * - In a real extension, use `chrome.tabs.Tab.favIconUrl` directly — Chrome provides
 *   the actual favicon URL for every tab, no external service needed.
 * - This prototype uses Google's S2 favicon API as a stand-in, which works identically.
 *
 * API: https://www.google.com/s2/favicons?domain=DOMAIN&sz=SIZE
 * - Public, no auth required, returns 16/32/64px PNGs
 * - Falls back to a generic globe icon if the favicon fails to load
 */

interface TabFaviconProps {
  url: string;
  title: string;
  size?: number; // px, defaults to 16
}

function extractDomain(url: string): string {
  // Handle both full URLs and bare domains
  let domain = url;
  domain = domain.replace(/^https?:\/\//, '');
  domain = domain.replace(/^www\./, '');
  domain = domain.split('/')[0];
  domain = domain.split('?')[0];
  return domain;
}

export function TabFavicon({ url, title, size = 16 }: TabFaviconProps) {
  const [failed, setFailed] = useState(false);
  const domain = extractDomain(url);

  // Google's favicon service — sz=32 for crisp 2x rendering at 16px
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;

  if (failed || !domain) {
    return (
      <div
        className="flex-shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <Globe size={size} strokeWidth={1.6} style={{ color: '#9b9a97' }} />
      </div>
    );
  }

  return (
    <div
      className="flex-shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <img
        src={faviconUrl}
        alt={`${title} favicon`}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          imageRendering: 'auto',
          borderRadius: '2px',
        }}
        onError={() => setFailed(true)}
        loading="lazy"
        draggable={false}
      />
    </div>
  );
}
