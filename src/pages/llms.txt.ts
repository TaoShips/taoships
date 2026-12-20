import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteConfig } from '@/config/site';
import { tools } from '@/data/tools';

export const GET: APIRoute = async () => {
  const apps = await getCollection('apps');
  const lines: string[] = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.description}`,
    '',
    '## Core Pages',
    '',
    `- [Home](${siteConfig.url}/): Personal home, selected work, and site directory by ${siteConfig.author}.`,
    `- [Apps](${siteConfig.url}/apps): Software and apps built and maintained by ${siteConfig.name}.`,
    `- [About](${siteConfig.url}/about): Developer background, working principles, and official channels.`,
    '',
    '## Apps',
    '',
  ];

  for (const app of apps) {
    lines.push(
      `- [${app.data.name}](${siteConfig.url}/apps/${app.id}): ${app.data.description} (Status: ${app.data.status})`,
    );
    lines.push(`  - [Support & FAQ](${siteConfig.url}/apps/${app.id}/support)`);
    lines.push(`  - [Privacy Policy](${siteConfig.url}/apps/${app.id}/privacy)`);
  }

  if (siteConfig.features.showTools && tools.length > 0) {
    lines.push('', '## Tools', '');
    for (const tool of tools) {
      lines.push(`- [${tool.name}](${siteConfig.url}/tools/${tool.slug}): ${tool.description}`);
    }
  }

  if (siteConfig.features.showBlog) {
    const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
      (a, b) => b.data.datePublished.getTime() - a.data.datePublished.getTime(),
    );
    if (posts.length > 0) {
      lines.push('', '## Writing', '');
      for (const post of posts) {
        lines.push(`- [${post.data.title}](${siteConfig.url}/blog/${post.id}): ${post.data.description}`);
      }
    }
  }

  lines.push(
    '',
    '## Contact',
    '',
    `- Support Email: ${siteConfig.supportEmail}`,
    ...siteConfig.sameAs.map((href) => `- ${href}`),
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
