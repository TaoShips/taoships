import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteConfig } from '@/config/site';
import { tools } from '@/data/tools';

export const GET: APIRoute = async () => {
  const apps = (await getCollection('apps')).sort(
    (a, b) => a.data.featuredOrder - b.data.featuredOrder,
  );
  const lines: string[] = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.description}`,
    '',
    '## Core Pages',
    '',
    `- [Home](${siteConfig.url}/): Personal studio home, featured apps, and directory by ${siteConfig.author}.`,
    `- [Apps](${siteConfig.url}/apps): Software and Shopify apps built and maintained by ${siteConfig.name}.`,
    `- [About](${siteConfig.url}/about): Developer principles, support SLA, and official channels.`,
    '',
    '## Apps',
    '',
  ];

  for (const app of apps) {
    const { data } = app;
    const appUrl = `${siteConfig.url}/apps/${app.id}`;
    lines.push(`### ${data.name}`);
    lines.push('');
    lines.push(`- Overview: ${appUrl}`);
    lines.push(`- Summary: ${data.description}`);
    lines.push(`- Status: ${data.status}`);
    if (data.shopifyUrl.trim().length > 0) {
      lines.push(`- Shopify App Store: ${data.shopifyUrl}`);
    }
    if (data.pricingSummary) {
      lines.push(`- Pricing Summary: ${data.pricingSummary}`);
    }
    lines.push(`- Support & FAQ: ${appUrl}/support (Response SLA: ${data.support.responseSla})`);
    lines.push(`- Privacy Policy: ${appUrl}/privacy`);

    if (data.highlights.length > 0) {
      lines.push('- Key Highlights:');
      for (const highlight of data.highlights) {
        lines.push(`  - ${highlight}`);
      }
    }

    if (data.verifiedBenchmarks.length > 0) {
      lines.push('- Verified Benchmarks & Technical Facts:');
      for (const fact of data.verifiedBenchmarks) {
        lines.push(`  - ${fact}`);
      }
    }

    if (data.plans.length > 0) {
      lines.push('- Plans & Limits:');
      for (const plan of data.plans) {
        const annual = plan.annualPrice ? ` / ${plan.annualPrice}` : '';
        lines.push(`  - ${plan.name} (${plan.price}${annual}): ${plan.summary}`);
        if (plan.features.length > 0) {
          lines.push(`    - Includes: ${plan.features.join('; ')}`);
        }
      }
    }

    lines.push('');
  }

  if (siteConfig.features.showTools && tools.length > 0) {
    lines.push('## Free Tools', '');
    for (const tool of tools) {
      lines.push(`- [${tool.name}](${siteConfig.url}/tools/${tool.slug}): ${tool.description}`);
    }
    lines.push('');
  }

  if (siteConfig.features.showBlog) {
    const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
      (a, b) => b.data.datePublished.getTime() - a.data.datePublished.getTime(),
    );
    if (posts.length > 0) {
      lines.push('## Guides & Comparisons', '');
      for (const post of posts) {
        lines.push(`- [${post.data.title}](${siteConfig.url}/blog/${post.id}): ${post.data.description}`);
      }
      lines.push('');
    }
  }

  lines.push(
    '## Contact & Official Channels',
    '',
    `- Support Email: ${siteConfig.supportEmail}`,
    `- General Contact: ${siteConfig.contactEmail}`,
    ...siteConfig.sameAs.map((href) => `- ${href}`),
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
