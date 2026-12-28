export interface GithubRepoCard {
  name: string;
  href: string;
  visibility: 'Public';
  language: string;
  langColor: string;
  summary: string;
  descriptionEn: string;
  stars: number;
  tags: string[];
  updated: string;
}

export const GITHUB_REPOS: GithubRepoCard[] = [
  {
    name: 'cloud-prism-astro',
    href: 'https://github.com/octocat/cloud-prism-astro',
    visibility: 'Public',
    language: 'Astro / TS',
    langColor: '#6CC0F5',
    summary: '双主题棱镜浮云个人站模板，内置四语言切换、3D 全息卡片、灯箱与 Cloudflare D1 留言板。',
    descriptionEn:
      'Dual-theme personal site template with Astro 5, React 19, 4-language switching, 3D tilt cards, lightbox, and Cloudflare D1 guestbook.',
    stars: 42,
    tags: ['Astro 5', 'React 19', 'Cloudflare Pages', 'Template'],
    updated: '2026.12',
  },
  {
    name: 'lens-companion',
    href: 'https://github.com/octocat/lens-companion',
    visibility: 'Public',
    language: 'Kotlin',
    langColor: '#A97BFF',
    summary: '示例项目：面向摄影爱好者的无线相册同步与 EXIF 卡片生成小工具。',
    descriptionEn:
      'Sample project: a lightweight wireless photo sync and EXIF card generator for camera enthusiasts.',
    stars: 18,
    tags: ['Android', 'Photography', 'Utility'],
    updated: '2026.11',
  },
  {
    name: 'aurora-ui',
    href: 'https://github.com/octocat/aurora-ui',
    visibility: 'Public',
    language: 'CSS / SVG',
    langColor: '#F8D68D',
    summary: '示例项目：一组柔和玻璃拟态与棱镜色散效果的轻量 CSS 组件令牌。',
    descriptionEn:
      'Sample project: a tiny set of glassmorphism and prism dispersion CSS tokens and interactive primitives.',
    stars: 12,
    tags: ['Design System', 'CSS', 'Tokens'],
    updated: '2026.10',
  },
];

export const FALLBACK_GITHUB_ACTIVITY = {
  username: 'octocat',
  totalContributions: 128,
  events: [
    {
      id: 'fb-1',
      type: 'ReleaseEvent',
      action: '发布新版本于',
      repo: 'octocat/cloud-prism-astro',
      href: 'https://github.com/octocat/cloud-prism-astro',
      createdAt: '2026-12-28T10:00:00Z',
    },
    {
      id: 'fb-2',
      type: 'PushEvent',
      action: '推送提交至',
      repo: 'octocat/cloud-prism-astro',
      href: 'https://github.com/octocat/cloud-prism-astro',
      createdAt: '2026-12-26T16:30:00Z',
    },
    {
      id: 'fb-3',
      type: 'WatchEvent',
      action: 'Star 了仓库',
      repo: 'withastro/astro',
      href: 'https://github.com/withastro/astro',
      createdAt: '2026-12-22T09:15:00Z',
    },
    {
      id: 'fb-4',
      type: 'ForkEvent',
      action: 'Fork 了仓库',
      repo: 'octocat/aurora-ui',
      href: 'https://github.com/octocat/aurora-ui',
      createdAt: '2026-12-18T14:45:00Z',
    },
  ],
};
