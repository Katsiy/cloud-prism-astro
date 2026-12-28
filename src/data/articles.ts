export type ArticleCategory = 'note' | 'travel' | 'photo';

export interface Article {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: ArticleCategory;
  categoryLabel: string;
  cover?: string;
  coverLayout?: 'landscape' | 'portrait';
  tags?: string[];
  paragraphs: string[];
}

export const ARTICLE_CATEGORIES: Array<{ key: 'all' | ArticleCategory; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'note', label: '随笔' },
  { key: 'travel', label: '游记' },
  { key: 'photo', label: '摄影笔记' },
];

/**
 * Articles data source (sorted newest first).
 * Add an item here and Astro will automatically generate its card and `/articles/<slug>` page.
 */
export const ARTICLES: Article[] = [
  {
    slug: 'getting-started',
    title: 'Getting Started with Cloud Prism',
    summary: 'A quick tour of the dual-theme canvas, 4-language switcher, and Cloudflare Pages + D1 setup.',
    date: '2026.12.28',
    category: 'note',
    categoryLabel: '随笔',
    cover: '/media/article-demo-landscape.svg',
    coverLayout: 'landscape',
    tags: ['Astro 5', 'Template', 'Guide'],
    paragraphs: [
      'Welcome to Cloud Prism — a calm, expressive personal site template built with Astro 5, React 19, TypeScript, and Cloudflare Pages.',
      '## Customize your data in one place',
      'Update src/data/site.ts, src/data/card.ts, src/data/creations.ts, and src/data/articles.ts to replace all demo content with your own profile, photos, links, and essays.',
      '## Zero-flash theme & language switching',
      'Cloud Prism reads theme and language preferences before first paint so visitors never see a jarring flash between Day/Night modes or zh-CN, zh-TW, ja, and en locales.',
      '## Free dynamic features on Cloudflare',
      'Pair the static site with Cloudflare Pages Functions and a free D1 database for a moderated guestbook with honeypot filtering, IP rate limiting, and SHA-256 timing-safe admin authentication.',
    ],
  },
  {
    slug: 'color-and-light',
    title: 'Designing Calm Interfaces with Prism Light',
    summary: 'Notes on pairing soft sky gradients, low-poly clouds, and subtle gold accents across light and dark modes.',
    date: '2026.12.20',
    category: 'photo',
    categoryLabel: '摄影笔记',
    cover: '/media/article-demo-portrait.svg',
    coverLayout: 'portrait',
    tags: ['Design', 'Color', 'Motion'],
    paragraphs: [
      'Good visual polish rarely shouts. Instead, it gives your photography, illustrations, and words room to breathe.',
      'All palette tokens live in src/styles/tokens.css so you can re-skin the entire site by swapping just a handful of CSS custom properties.',
    ],
  },
];
