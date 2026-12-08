import editorialGuidesRaw from './editorialGuides.json';

export interface EditorialSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface EditorialGuide {
  slug: string;
  title: string;
  subtitle: string;
  category: 'Watch Orders' | 'Curation' | 'Studios & Craft' | 'Genres & Culture' | 'Tracking Guide';
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  authorRole: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: EditorialSection[];
  recommendedAnimeIds: Array<{ id: number; title: string; reason: string }>;
  keywords: string;
}

export const EDITORIAL_GUIDES: EditorialGuide[] = editorialGuidesRaw as EditorialGuide[];

export function getGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}
