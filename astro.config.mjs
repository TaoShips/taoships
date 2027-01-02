import { defineConfig } from 'astro/config';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

function hasPublishedFiles(relativeDir, predicate) {
  const dirPath = fileURLToPath(new URL(relativeDir, import.meta.url));
  if (!existsSync(dirPath)) return false;
  return readdirSync(dirPath).some(predicate);
}

function parseFrontmatterDate(content, key) {
  const match = new RegExp(`^${key}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})["']?`, 'm').exec(
    content,
  );
  return match ? `${match[1]}T00:00:00.000Z` : null;
}

function buildContentLastmodMap() {
  const map = new Map();
  let latestSiteDate = null;
  let latestAppsDate = null;
  let latestBlogDate = null;

  const trackMax = (current, candidate) =>
    !candidate ? current : !current || candidate > current ? candidate : current;

  const appsDir = fileURLToPath(new URL('./src/content/apps', import.meta.url));
  if (existsSync(appsDir)) {
    for (const file of readdirSync(appsDir)) {
      if (!/\.(md|mdx)$/i.test(file)) continue;
      const slug = file.replace(/\.(md|mdx)$/i, '');
      const raw = readFileSync(join(appsDir, file), 'utf8');
      const date =
        parseFrontmatterDate(raw, 'dateModified') ??
        parseFrontmatterDate(raw, 'datePublished');
      const privacyDate = parseFrontmatterDate(raw, 'lastUpdated') ?? date;
      if (date) {
        map.set(`/apps/${slug}`, date);
        map.set(`/apps/${slug}/support`, date);
        latestAppsDate = trackMax(latestAppsDate, date);
        latestSiteDate = trackMax(latestSiteDate, date);
      }
      if (privacyDate) {
        map.set(`/apps/${slug}/privacy`, privacyDate);
      }
    }
  }

  const blogDir = fileURLToPath(new URL('./src/content/blog', import.meta.url));
  if (existsSync(blogDir)) {
    for (const file of readdirSync(blogDir)) {
      if (!/\.(md|mdx)$/i.test(file)) continue;
      const slug = file.replace(/\.(md|mdx)$/i, '');
      const raw = readFileSync(join(blogDir, file), 'utf8');
      if (/^draft:\s*true\b/m.test(raw)) continue;
      const date =
        parseFrontmatterDate(raw, 'dateModified') ??
        parseFrontmatterDate(raw, 'datePublished');
      if (date) {
        map.set(`/blog/${slug}`, date);
        latestBlogDate = trackMax(latestBlogDate, date);
        latestSiteDate = trackMax(latestSiteDate, date);
      }
    }
  }

  if (latestSiteDate) map.set('/', latestSiteDate);
  if (latestAppsDate) map.set('/apps', latestAppsDate);
  if (latestBlogDate) map.set('/blog', latestBlogDate);

  return map;
}

const hasBlogPosts = hasPublishedFiles('./src/content/blog', (name) =>
  /\.(md|mdx)$/i.test(name),
);
const hasToolPages = hasPublishedFiles(
  './src/pages/tools',
  (name) => /\.astro$/i.test(name) && name !== 'index.astro',
);
const contentLastmodMap = buildContentLastmodMap();

export default defineConfig({
  site: 'https://taoships.com',
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';
        if (!hasBlogPosts && pathname === '/blog') return false;
        if (!hasToolPages && pathname === '/tools') return false;
        return true;
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname.replace(/\/+$/, '') || '/';
        const lastmod = contentLastmodMap.get(pathname);
        if (lastmod) {
          item.lastmod = lastmod;
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
