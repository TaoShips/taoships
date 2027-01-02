import { defineConfig } from 'astro/config';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

function hasPublishedFiles(relativeDir, predicate) {
  const dirPath = fileURLToPath(new URL(relativeDir, import.meta.url));
  if (!existsSync(dirPath)) return false;
  return readdirSync(dirPath).some(predicate);
}

const hasBlogPosts = hasPublishedFiles('./src/content/blog', (name) =>
  /\.(md|mdx)$/i.test(name),
);
const hasToolPages = hasPublishedFiles(
  './src/pages/tools',
  (name) => /\.astro$/i.test(name) && name !== 'index.astro',
);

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
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
