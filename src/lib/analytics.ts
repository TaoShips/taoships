export type UtmMedium = 'tool' | 'blog' | 'landing';

export interface ShopifyUtmParams {
  medium: UtmMedium;
  campaign: string;
}

/**
 * Append standardized TaoShips UTM parameters to outbound Shopify App Store links.
 * Format: ?utm_source=taoships&utm_medium={tool|blog|landing}&utm_campaign={slug}
 */
export function buildShopifyUtmUrl(
  baseUrl: string,
  params: ShopifyUtmParams,
): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return '';

  try {
    const url = new URL(trimmed);
    url.searchParams.set('utm_source', 'taoships');
    url.searchParams.set('utm_medium', params.medium);
    url.searchParams.set('utm_campaign', params.campaign);
    return url.toString();
  } catch {
    return trimmed;
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackToolUse(toolName: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'tool_use', { tool_name: toolName });
}

export function trackCtaInstallClick(sourcePage: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'cta_install_click', { source_page: sourcePage });
}
