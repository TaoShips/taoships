export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
  highlight?: string;
  relatedAppSlug?: string;
  status: 'live' | 'beta';
}

export const tools: ToolMeta[] = [
  {
    slug: 'shopify-size-chart-generator',
    name: 'Shopify HTML Size Chart Generator',
    description:
      'Build clean, mobile-friendly HTML size charts with automatic cm/in conversion and paste directly into Shopify product descriptions.',
    category: 'Shopify · Sizing',
    highlight: 'Copy-ready HTML · cm/in',
    relatedAppSlug: 'fitgrid',
    status: 'live',
  },
  {
    slug: 'apparel-return-cost-calculator',
    name: 'Apparel Sizing Return Cost Calculator',
    description:
      'Estimate how much sizing-related returns cost your apparel store each month and how quickly better size guidance pays for itself.',
    category: 'Shopify · ROI',
    highlight: 'Monthly & annual ROI',
    relatedAppSlug: 'fitgrid',
    status: 'live',
  },
];
