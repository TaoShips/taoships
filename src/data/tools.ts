export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
  relatedAppSlug?: string;
  status: 'live' | 'beta';
}

// Phase 2 registry: add real merchant micro-tools here once built.
export const tools: ToolMeta[] = [];
