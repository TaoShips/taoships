export interface SocialLinks {
  github: string;
  x: string;
  reddit: string;
  instagram: string;
  shopifyPartner: string;
}

export interface SiteConfig {
  name: string;
  author: string;
  url: string;
  locale: string;
  title: string;
  description: string;
  supportEmail: string;
  contactEmail: string;
  assets: {
    logo: string;
    favicon: string;
    ogImage: string;
  };
  social: SocialLinks;
  sameAs: string[];
  features: {
    showTools: boolean;
    showBlog: boolean;
    showNewsletter: boolean;
  };
  newsletter: {
    enabled: boolean;
    actionUrl: string;
    emailFieldName: string;
    heading: string;
    description: string;
    buttonLabel: string;
  };
  analytics: {
    cloudflareToken: string;
    ga4MeasurementId: string;
  };
}

const social: SocialLinks = {
  github: 'https://github.com/taoships',
  x: 'https://x.com/heytaoships',
  reddit: 'https://www.reddit.com/user/heytaoships',
  instagram: 'https://www.instagram.com/taoships',
  shopifyPartner: 'https://apps.shopify.com/partners/easyworld7',
};

export const siteConfig: SiteConfig = {
  name: 'TaoShips',
  author: 'Tao',
  url: 'https://taoships.com',
  locale: 'en-US',
  title: 'TaoShips — Software & Practical Tools by Tao',
  description:
    'I am Tao (TaoShips), an independent developer building calm, practical software, e-commerce apps, and web tools.',
  supportEmail: 'support@taoships.com',
  contactEmail: 'tao@taoships.com',
  assets: {
    logo: '/logo.svg',
    favicon: '/favicon.svg',
    ogImage: '/og-default.png',
  },
  social,
  sameAs: Object.values(social).filter((href) => href.trim().length > 0),
  features: {
    showTools: true,
    showBlog: true,
    showNewsletter: false,
  },
  newsletter: {
    enabled: false,
    actionUrl: '',
    emailFieldName: 'email',
    heading: 'Product updates, quietly delivered',
    description:
      'Occasional release notes and practical tools for Shopify merchants. No spam, unsubscribe anytime.',
    buttonLabel: 'Subscribe',
  },
  analytics: {
    cloudflareToken: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN ?? '',
    ga4MeasurementId: import.meta.env.PUBLIC_GA4_ID ?? '',
  },
};

export const socialLinkItems = [
  { key: 'github', label: 'GitHub', handle: '@taoships', href: social.github },
  { key: 'x', label: 'X', handle: '@heytaoships', href: social.x },
  { key: 'reddit', label: 'Reddit', handle: 'u/heytaoships', href: social.reddit },
  {
    key: 'instagram',
    label: 'Instagram',
    handle: '@taoships',
    href: social.instagram,
  },
  {
    key: 'shopifyPartner',
    label: 'Shopify App Store',
    handle: 'TaoShips',
    href: social.shopifyPartner,
  },
].filter((item) => item.href.trim().length > 0);
