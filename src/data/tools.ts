export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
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
    relatedAppSlug: 'fitgrid',
    status: 'live',
  },
];
