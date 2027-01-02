/**
 * Lightweight Cloudflare Worker edge middleware for TaoShips.
 *
 * - Serves all static Astro assets via the ASSETS binding (preserving _redirects,
 *   _headers, html_handling, and 404-page behavior).
 * - Filters out static files (.css, .js, images, fonts) so only HTML pages,
 *   /llms.txt, and 4xx/5xx error responses are evaluated.
 * - Matches the 4-tier search & AI crawler taxonomy and asynchronously records
 *   minimal metadata to Workers Analytics Engine via ctx.waitUntil without
 *   delaying responses.
 */

type CrawlerTier =
  | 'tier1_search'
  | 'tier2_ai_index'
  | 'tier3_ai_user'
  | 'tier4_ai_training';

interface CrawlerMatch {
  name: string;
  tier: CrawlerTier;
}

interface AnalyticsEngineDataPoint {
  blobs?: string[];
  doubles?: number[];
  indexes?: string[];
}

interface AnalyticsEngineDataset {
  writeDataPoint(event?: AnalyticsEngineDataPoint): void;
}

interface AssetsFetcher {
  fetch(input: Request | string): Promise<Response>;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

interface CloudflareRequest extends Request {
  cf?: {
    asn?: number;
  };
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
  CRAWLER_LOGS?: AnalyticsEngineDataset;
}

const STATIC_EXT_RE =
  /\.(?:css|js|mjs|cjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|pdf|zip)$/i;

// Ordered from most specific to most general so sub-bots match before parent tokens.
const CRAWLER_RULES: Array<{ pattern: RegExp; match: CrawlerMatch }> = [
  // Tier 3: Real-time user-triggered AI fetchers (highest buyer-intent signal)
  { pattern: /ChatGPT-User/i, match: { name: 'ChatGPT-User', tier: 'tier3_ai_user' } },
  { pattern: /Perplexity-User/i, match: { name: 'Perplexity-User', tier: 'tier3_ai_user' } },
  { pattern: /Claude-User/i, match: { name: 'Claude-User', tier: 'tier3_ai_user' } },

  // Tier 2: AI search indexing crawlers
  { pattern: /OAI-SearchBot/i, match: { name: 'OAI-SearchBot', tier: 'tier2_ai_index' } },
  { pattern: /PerplexityBot/i, match: { name: 'PerplexityBot', tier: 'tier2_ai_index' } },
  { pattern: /Claude-SearchBot/i, match: { name: 'Claude-SearchBot', tier: 'tier2_ai_index' } },

  // Tier 1: Traditional search engines
  { pattern: /Googlebot/i, match: { name: 'Googlebot', tier: 'tier1_search' } },
  { pattern: /Bingbot/i, match: { name: 'Bingbot', tier: 'tier1_search' } },

  // Tier 4: AI background training crawlers
  { pattern: /GPTBot/i, match: { name: 'GPTBot', tier: 'tier4_ai_training' } },
  { pattern: /ClaudeBot/i, match: { name: 'ClaudeBot', tier: 'tier4_ai_training' } },
  { pattern: /Bytespider/i, match: { name: 'Bytespider', tier: 'tier4_ai_training' } },
  { pattern: /Google-Extended/i, match: { name: 'Google-Extended', tier: 'tier4_ai_training' } },
];

function matchCrawler(userAgent: string): CrawlerMatch | null {
  if (!userAgent) return null;
  for (const rule of CRAWLER_RULES) {
    if (rule.pattern.test(userAgent)) {
      return rule.match;
    }
  }
  return null;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.length > 200 ? pathname.slice(0, 200) : pathname;
}

export default {
  async fetch(
    request: CloudflareRequest,
    env: WorkerEnv,
    ctx: WorkerExecutionContext,
  ): Promise<Response> {
    const rawResponse = await env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const isStagingHost =
      url.hostname.endsWith('.workers.dev') ||
      url.hostname.endsWith('.pages.dev');

    let response = rawResponse;
    if (isStagingHost) {
      const headers = new Headers(rawResponse.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      response = new Response(rawResponse.body, {
        status: rawResponse.status,
        statusText: rawResponse.statusText,
        headers,
      });
    }

    if (!env.CRAWLER_LOGS) {
      return response;
    }

    const method = request.method.toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      return response;
    }

    if (STATIC_EXT_RE.test(url.pathname)) {
      return response;
    }

    const crawler = matchCrawler(request.headers.get('user-agent') ?? '');
    if (!crawler) {
      return response;
    }

    const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
    const isHtml = contentType.includes('text/html');
    const isLlms = url.pathname === '/llms.txt';
    const isError = response.status >= 400;

    if (!isHtml && !isLlms && !isError) {
      return response;
    }

    const resourceType = isError ? 'error' : isLlms ? 'llms' : 'html';
    const pathname = normalizePathname(url.pathname);
    const cleanFullUrl = `${url.origin}${pathname}`.slice(0, 256);
    const asn = request.cf?.asn !== undefined ? String(request.cf.asn) : 'unknown';
    const status = response.status;

    ctx.waitUntil(
      Promise.resolve().then(() => {
        try {
          env.CRAWLER_LOGS?.writeDataPoint({
            blobs: [
              crawler.name,  // blob1: crawler name
              crawler.tier,  // blob2: crawler tier (tier1..tier4)
              pathname,      // blob3: normalized pathname
              cleanFullUrl,  // blob4: origin + pathname
              asn,           // blob5: request.cf.asn (for spoofed UA filtering)
              resourceType,  // blob6: html | llms | error
            ],
            doubles: [
              status,        // double1: HTTP status code
              1,             // double2: request count
            ],
            indexes: [crawler.tier],
          });
        } catch {
          // Never fail a live response because of telemetry
        }
      }),
    );

    return response;
  },
};
