import { siteConfig } from '@/config/site';
import type { CollectionEntry } from 'astro:content';

export type JsonLdNode = Record<string, unknown>;

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface HowToStepItem {
  name: string;
  text: string;
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  return new URL(pathOrUrl, siteConfig.url).toString();
}

export function buildPersonNode(): JsonLdNode {
  return {
    '@type': 'Person',
    '@id': `${siteConfig.url}/#person`,
    name: siteConfig.author,
    alternateName: siteConfig.name,
    url: `${siteConfig.url}/about`,
    email: `mailto:${siteConfig.supportEmail}`,
    ...(siteConfig.sameAs.length > 0 ? { sameAs: siteConfig.sameAs } : {}),
  };
}

export function buildOrganizationNode(): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl(siteConfig.assets.logo),
    email: `mailto:${siteConfig.supportEmail}`,
    founder: { '@id': `${siteConfig.url}/#person` },
    ...(siteConfig.sameAs.length > 0 ? { sameAs: siteConfig.sameAs } : {}),
  };
}

export function buildWebsiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: siteConfig.name,
    description: siteConfig.description,
    inLanguage: siteConfig.locale,
    publisher: { '@id': `${siteConfig.url}/#organization` },
  };
}

export function buildBreadcrumbNode(items: BreadcrumbItem[]): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

function extractUsdPrice(priceLabel: string): string | null {
  const match = /\$\s*(\d+(?:\.\d{1,2})?)/.exec(priceLabel);
  return match ? match[1] : null;
}

export function buildSoftwareApplicationNode(
  app: CollectionEntry<'apps'>,
  url: string,
): JsonLdNode {
  const { data } = app;
  const fullUrl = absoluteUrl(url);
  const node: JsonLdNode = {
    '@type': 'SoftwareApplication',
    '@id': `${fullUrl}#software`,
    name: data.name,
    description: data.description,
    url: fullUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Shopify',
    inLanguage: siteConfig.locale,
    author: { '@id': `${siteConfig.url}/#person` },
    publisher: { '@id': `${siteConfig.url}/#organization` },
  };

  if (data.version) {
    node.softwareVersion = data.version;
  }
  if (data.shopifyUrl) {
    node.installUrl = data.shopifyUrl;
  }
  if (data.ogImage) {
    node.screenshot = absoluteUrl(data.ogImage);
  }
  if (data.highlights.length > 0) {
    node.featureList = data.highlights;
  }

  const offers = data.plans
    .map((plan) => {
      const price = extractUsdPrice(plan.price);
      if (price === null) return null;
      return {
        '@type': 'Offer',
        name: plan.name,
        price,
        priceCurrency: 'USD',
        description: plan.summary,
        url: fullUrl,
      };
    })
    .filter((offer): offer is NonNullable<typeof offer> => offer !== null);

  if (offers.length > 0) {
    node.offers = offers;
  }

  return node;
}

export function buildFaqPageNode(
  faqs: Array<{ question: string; answer: string }>,
): JsonLdNode {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToNode(params: {
  name: string;
  description: string;
  url: string;
  steps: HowToStepItem[];
}): JsonLdNode {
  return {
    '@type': 'HowTo',
    name: params.name,
    description: params.description,
    url: absoluteUrl(params.url),
    inLanguage: siteConfig.locale,
    step: params.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function buildBlogPostingNode(params: {
  title: string;
  description: string;
  url: string;
  datePublished: Date;
  dateModified: Date;
  ogImage?: string;
}): JsonLdNode {
  return {
    '@type': 'BlogPosting',
    headline: params.title,
    description: params.description,
    url: absoluteUrl(params.url),
    mainEntityOfPage: absoluteUrl(params.url),
    datePublished: params.datePublished.toISOString(),
    dateModified: params.dateModified.toISOString(),
    image: absoluteUrl(params.ogImage ?? siteConfig.assets.ogImage),
    author: { '@id': `${siteConfig.url}/#person` },
    publisher: { '@id': `${siteConfig.url}/#organization` },
    inLanguage: siteConfig.locale,
  };
}

export function buildWebApplicationNode(params: {
  name: string;
  description: string;
  url: string;
}): JsonLdNode {
  return {
    '@type': 'WebApplication',
    '@id': `${absoluteUrl(params.url)}#webapp`,
    name: params.name,
    description: params.description,
    url: absoluteUrl(params.url),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: siteConfig.locale,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: { '@id': `${siteConfig.url}/#person` },
    publisher: { '@id': `${siteConfig.url}/#organization` },
  };
}

export function buildWebPageNode(params: {
  name: string;
  description: string;
  url: string;
  dateModified?: Date;
}): JsonLdNode {
  return {
    '@type': 'WebPage',
    name: params.name,
    description: params.description,
    url: absoluteUrl(params.url),
    inLanguage: siteConfig.locale,
    isPartOf: { '@id': `${siteConfig.url}/#website` },
    ...(params.dateModified
      ? { dateModified: params.dateModified.toISOString() }
      : {}),
  };
}

export function buildGraph(nodes: JsonLdNode[]): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}
