import media from './media.json';

export interface Swatch {
  name: string;
  en: string;
  hex: string;
  role: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  date: string;
  src: string;
  fullSrc: string;
  width: number;
  height: number;
  objectPosition: string;
  layout: 'lead' | 'companion' | 'portrait' | 'diptych';
}

export interface CommissionPhoto {
  id: string;
  subject: string;
  date: string;
  src: string;
  fullSrc: string;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait';
  objectPosition: string;
  featured: boolean;
}

export interface TimelineEntry {
  year: string;
  title: string;
  summary: string;
  image: string;
  fullImage: string;
  width: number;
  height: number;
}

export interface VideoWork {
  title: string;
  category: string;
  note: string;
  views: string;
  href: string;
  cover?: string;
}

export const SITE = {
  siteName: 'Cloud Prism Demo',
  brand: 'Aoi Sora',
  englishBrand: 'Cloud Prism',
  epithet: 'Creator · Photographer · Developer',
  title: 'Cloud Prism · Personal Site Template',
  description: 'A serene dual-theme personal website template built with Astro 5, React 19, and Cloudflare Pages.',
  heroLine: 'Light drifts through low-poly clouds — a quiet corner on the web.',
  heroCta: 'Explore',
  qq: '100000000',
  githubUser: 'octocat',
  githubUrl: 'https://github.com/octocat',
  socials: [
    {
      id: 'bilibili',
      name: 'Bilibili',
      handle: '@CloudPrismDemo',
      href: 'https://space.bilibili.com/',
    },
    {
      id: 'douyin',
      name: 'Douyin',
      handle: '@CloudPrismDemo',
      href: 'https://www.douyin.com/',
    },
    {
      id: 'x',
      name: 'X',
      handle: '@cloudprism_demo',
      href: 'https://x.com/',
    },
  ],
  nav: [
    { label: '首页', href: '/', i18nKey: 'nav.home' },
    { label: '名片', href: '/card', i18nKey: 'nav.card' },
    { label: '造物', href: '/creations', i18nKey: 'nav.creations' },
    { label: '摄影', href: '/photography', i18nKey: 'nav.photography' },
    { label: '稿件', href: '/gallery', i18nKey: 'nav.gallery' },
    { label: '文章', href: '/articles', i18nKey: 'nav.articles' },
    { label: '友链', href: '/friends', i18nKey: 'nav.friends' },
    { label: '留言板', href: '/guestbook', i18nKey: 'nav.guestbook' },
  ],
};

export const OFFICIAL_PALETTE: Swatch[] = [
  { name: '云雾白', en: 'Cloud Mist', hex: '#E6ECF2', role: 'Primary mist & surface' },
  { name: '星铃浅金', en: 'Bell Light', hex: '#F8D68D', role: 'Warm highlight & starlight' },
  { name: '雪绒纯白', en: 'Snow Fur', hex: '#FFFFFF', role: 'Pure light accent' },
  { name: '肉垫樱粉', en: 'Blossom Rose', hex: '#F0A8A0', role: 'Soft warm blush' },
  { name: '深靛墨', en: 'Indigo Ink', hex: '#46516B', role: 'Primary ink & anchors' },
  { name: '烟岚蓝灰', en: 'Periwinkle', hex: '#98ACCE', role: 'Secondary cool shadow' },
  { name: '冰蔚蓝瞳', en: 'Azure Glow', hex: '#6CC0F5', role: 'Day theme primary accent' },
  { name: '琥珀金瞳', en: 'Amber Gold', hex: '#E8AD36', role: 'Night theme warm accent' },
  { name: '尾结朱红', en: 'Crimson Knot', hex: '#A62B31', role: 'Editorial seal accent' },
  { name: '晴空雾蓝', en: 'Sky Slate', hex: '#9AB3D1', role: 'Horizon tint & dividers' },
];

export const FURSUIT_GALLERY: GalleryItem[] = [
  {
    id: 'harbor-bokeh',
    title: 'Harbor Glow',
    date: '2026.11 · Demo Series',
    src: media.images['fursuit-harbor'].src,
    fullSrc: media.images['fursuit-harbor-full'].src,
    width: media.images['fursuit-harbor'].width,
    height: media.images['fursuit-harbor'].height,
    objectPosition: '50% 50%',
    layout: 'lead',
  },
  {
    id: 'cafe-cup',
    title: 'Afternoon Light',
    date: '2026.11 · Demo Series',
    src: media.images['fursuit-cafe-cup'].src,
    fullSrc: media.images['fursuit-cafe-cup-full'].src,
    width: media.images['fursuit-cafe-cup'].width,
    height: media.images['fursuit-cafe-cup'].height,
    objectPosition: '50% 50%',
    layout: 'companion',
  },
  {
    id: 'flower-wall',
    title: 'Azure Bloom',
    date: '2026.06 · Demo Series',
    src: media.images['fursuit-flower'].src,
    fullSrc: media.images['fursuit-flower-full'].src,
    width: media.images['fursuit-flower'].width,
    height: media.images['fursuit-flower'].height,
    objectPosition: '50% 50%',
    layout: 'portrait',
  },
  {
    id: 'pillar-peek',
    title: 'Quiet Corner',
    date: '2026.06 · Demo Series',
    src: media.images['fursuit-peek'].src,
    fullSrc: media.images['fursuit-peek-full'].src,
    width: media.images['fursuit-peek'].width,
    height: media.images['fursuit-peek'].height,
    objectPosition: '50% 50%',
    layout: 'portrait',
  },
  {
    id: 'night-wave',
    title: 'Night Drift',
    date: '2026.11 · Demo Series',
    src: media.images['fursuit-wave'].src,
    fullSrc: media.images['fursuit-wave-full'].src,
    width: media.images['fursuit-wave'].width,
    height: media.images['fursuit-wave'].height,
    objectPosition: '50% 50%',
    layout: 'portrait',
  },
  {
    id: 'cafe-window',
    title: 'Window Mist',
    date: '2026.11 · Demo Series',
    src: media.images['fursuit-cafe-window'].src,
    fullSrc: media.images['fursuit-cafe-window-full'].src,
    width: media.images['fursuit-cafe-window'].width,
    height: media.images['fursuit-cafe-window'].height,
    objectPosition: '50% 50%',
    layout: 'diptych',
  },
  {
    id: 'cafe-table',
    title: 'Still Table',
    date: '2026.11 · Demo Series',
    src: media.images['fursuit-cafe-table'].src,
    fullSrc: media.images['fursuit-cafe-table-full'].src,
    width: media.images['fursuit-cafe-table'].width,
    height: media.images['fursuit-cafe-table'].height,
    objectPosition: '50% 50%',
    layout: 'diptych',
  },
];

export const ART_HIGHLIGHTS = [
  {
    id: 'hero-echo-art',
    artist: 'Artist: Demo Illustrator A',
    src: media.images['hero-echo'].src,
    fullSrc: media.images['hero-echo'].src,
    width: media.images['hero-echo'].width,
    height: media.images['hero-echo'].height,
    contain: true,
  },
  {
    id: 'echo-art',
    artist: 'Artist: Demo Illustrator B',
    src: media.images['art-sample-02'].src,
    fullSrc: media.images['art-sample-02-full'].src,
    width: media.images['art-sample-02'].width,
    height: media.images['art-sample-02'].height,
    contain: true,
  },
  {
    id: 'cloud-star-art',
    artist: 'Artist: Demo Illustrator C',
    src: media.images['cloud-star'].src,
    fullSrc: media.images['cloud-star'].src,
    width: media.images['cloud-star'].width,
    height: media.images['cloud-star'].height,
    contain: true,
  },
  {
    id: 'l2d-art',
    artist: 'Artist: Demo Studio',
    src: media.images['avatar-l2d'].src,
    fullSrc: media.images['avatar-l2d'].src,
    width: media.images['avatar-l2d'].width,
    height: media.images['avatar-l2d'].height,
    contain: true,
  },
];

export const MERCH_CARDS = [
  {
    id: 'pass-26ss',
    title: 'Prism Pass 01',
    subtitle: '3D Holographic Tilt Card Demo',
    spec: 'Portrait · Touch & Mouse Tilt',
    src: media.images['pass-26ss'].src,
    width: media.images['pass-26ss'].width,
    height: media.images['pass-26ss'].height,
    orientation: 'portrait' as const,
  },
  {
    id: 'nfc-pass',
    title: 'NFC Card Demo',
    subtitle: 'Landscape Foil Card Showcase',
    spec: 'Landscape · Specular Sheen',
    src: media.images['nfc-front'].src,
    width: media.images['nfc-front'].width,
    height: media.images['nfc-front'].height,
    orientation: 'landscape' as const,
  },
  {
    id: 'furry-card-26',
    title: 'Event Badge Demo',
    subtitle: 'Collectible Pass Layout',
    spec: 'Portrait · Responsive Frame',
    src: media.images['card-26-1'].src,
    width: media.images['card-26-1'].width,
    height: media.images['card-26-1'].height,
    orientation: 'portrait' as const,
  },
];

export const COMMISSION_PHOTOS: CommissionPhoto[] = [
  { id: 'comm-01', subject: 'Sample 01', date: '2026.11', src: media.images['comm-01'].src, fullSrc: media.images['comm-01-full'].src, width: media.images['comm-01'].width, height: media.images['comm-01'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-02', subject: 'Sample 02', date: '2026.11', src: media.images['comm-02'].src, fullSrc: media.images['comm-02-full'].src, width: media.images['comm-02'].width, height: media.images['comm-02'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-03', subject: 'Sample 03', date: '2026.11', src: media.images['comm-03'].src, fullSrc: media.images['comm-03-full'].src, width: media.images['comm-03'].width, height: media.images['comm-03'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-04', subject: 'Sample 04', date: '2026.11', src: media.images['comm-04'].src, fullSrc: media.images['comm-04-full'].src, width: media.images['comm-04'].width, height: media.images['comm-04'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-05', subject: 'Sample 05', date: '2026.11', src: media.images['comm-05'].src, fullSrc: media.images['comm-05-full'].src, width: media.images['comm-05'].width, height: media.images['comm-05'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-06', subject: 'Sample 06', date: '2026.11', src: media.images['comm-06'].src, fullSrc: media.images['comm-06-full'].src, width: media.images['comm-06'].width, height: media.images['comm-06'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: true },
  { id: 'comm-07', subject: 'Sample 07', date: '2026.11', src: media.images['comm-07'].src, fullSrc: media.images['comm-07-full'].src, width: media.images['comm-07'].width, height: media.images['comm-07'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: false },
  { id: 'comm-08', subject: 'Sample 08', date: '2026.11', src: media.images['comm-08'].src, fullSrc: media.images['comm-08-full'].src, width: media.images['comm-08'].width, height: media.images['comm-08'].height, orientation: 'landscape', objectPosition: '50% 50%', featured: false },
  { id: 'comm-09', subject: 'Sample 09', date: '2026.11', src: media.images['comm-09'].src, fullSrc: media.images['comm-09-full'].src, width: media.images['comm-09'].width, height: media.images['comm-09'].height, orientation: 'portrait', objectPosition: '50% 50%', featured: false },
  { id: 'comm-10', subject: 'Sample 10', date: '2026.11', src: media.images['comm-10'].src, fullSrc: media.images['comm-10-full'].src, width: media.images['comm-10'].width, height: media.images['comm-10'].height, orientation: 'portrait', objectPosition: '50% 50%', featured: false },
];

export const VIDEO_WORKS: VideoWork[] = [
  {
    title: 'Sample Feature Video — Cloud Prism Walkthrough',
    category: 'Showcase',
    note: 'Replace with your own featured video link and cover.',
    views: 'Watch ↗',
    href: 'https://example.com/video-1',
    cover: media.images['video-lixiang'].src,
  },
  {
    title: 'Weekend Vlog — Chasing Golden Hour',
    category: 'Vlog',
    note: 'A sample entry showing how video lists are formatted.',
    views: 'Watch ↗',
    href: 'https://example.com/video-2',
  },
  {
    title: 'Short Film — Low-Poly Horizon',
    category: 'Short',
    note: 'Lightweight card links with category badge and metadata.',
    views: 'Watch ↗',
    href: 'https://example.com/video-3',
  },
  {
    title: 'Behind the Scenes — Building with Astro 5',
    category: 'Tech',
    note: 'Showcase your tutorials, livestreams, or reels.',
    views: 'Watch ↗',
    href: 'https://example.com/video-4',
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    year: '2022',
    title: 'First Step',
    summary: 'Opened the first window',
    image: media.images['milestone-2022'].src,
    fullImage: media.images['milestone-2022-full'].src,
    width: media.images['milestone-2022'].width,
    height: media.images['milestone-2022'].height,
  },
  {
    year: '2023',
    title: 'Exploring',
    summary: 'Collected fragments of light',
    image: media.images['milestone-2023'].src,
    fullImage: media.images['milestone-2023-full'].src,
    width: media.images['milestone-2023'].width,
    height: media.images['milestone-2023'].height,
  },
  {
    year: '2024',
    title: 'Wandering',
    summary: 'Found a calmer rhythm',
    image: media.images['milestone-2024'].src,
    fullImage: media.images['milestone-2024-full'].src,
    width: media.images['milestone-2024'].width,
    height: media.images['milestone-2024'].height,
  },
  {
    year: '2025',
    title: 'Drifting',
    summary: 'Refined craft & curiosity',
    image: media.images['milestone-2025'].src,
    fullImage: media.images['milestone-2025-full'].src,
    width: media.images['milestone-2025'].width,
    height: media.images['milestone-2025'].height,
  },
  {
    year: '2026',
    title: 'New Chapter',
    summary: 'Shared Cloud Prism with everyone',
    image: media.images['milestone-2026'].src,
    fullImage: media.images['milestone-2026-full'].src,
    width: media.images['milestone-2026'].width,
    height: media.images['milestone-2026'].height,
  },
];

export type ArtworkCategory = 'sheet' | 'normal' | 'chibi';

export interface ExtendedArtwork {
  id: string;
  artist: string;
  category: ArtworkCategory;
  categoryLabel: string;
  src: string;
  fullSrc: string;
  width: number;
  height: number;
  contain?: boolean;
}

export const EXTENDED_ARTWORKS: ExtendedArtwork[] = [
  {
    id: 'ref-sheet-full',
    artist: 'Character Sheet (Demo)',
    category: 'sheet',
    categoryLabel: '设定图',
    src: media.images['ref-sheet-thumb'].src,
    fullSrc: media.images['ref-sheet'].src,
    width: media.images['ref-sheet-thumb'].width,
    height: media.images['ref-sheet-thumb'].height,
    contain: true,
  },
  {
    id: 'l2d-art',
    artist: 'Avatar Concept (Demo)',
    category: 'sheet',
    categoryLabel: '设定图',
    src: media.images['avatar-l2d'].src,
    fullSrc: media.images['avatar-l2d'].src,
    width: media.images['avatar-l2d'].width,
    height: media.images['avatar-l2d'].height,
    contain: true,
  },
  {
    id: 'hero-echo-art',
    artist: 'Illustration 01 (Demo)',
    category: 'normal',
    categoryLabel: '正比',
    src: media.images['hero-echo'].src,
    fullSrc: media.images['hero-echo'].src,
    width: media.images['hero-echo'].width,
    height: media.images['hero-echo'].height,
    contain: true,
  },
  {
    id: 'echo-art',
    artist: 'Illustration 02 (Demo)',
    category: 'normal',
    categoryLabel: '正比',
    src: media.images['art-sample-02'].src,
    fullSrc: media.images['art-sample-02-full'].src,
    width: media.images['art-sample-02'].width,
    height: media.images['art-sample-02'].height,
    contain: true,
  },
  {
    id: 'art-mijiu',
    artist: 'Illustration 03 (Demo)',
    category: 'normal',
    categoryLabel: '正比',
    src: media.images['art-mijiu'].src,
    fullSrc: media.images['art-mijiu-full'].src,
    width: media.images['art-mijiu'].width,
    height: media.images['art-mijiu'].height,
    contain: false,
  },
  {
    id: 'cloud-star-art',
    artist: 'Chibi Sample 01 (Demo)',
    category: 'chibi',
    categoryLabel: 'Q版',
    src: media.images['cloud-star'].src,
    fullSrc: media.images['cloud-star'].src,
    width: media.images['cloud-star'].width,
    height: media.images['cloud-star'].height,
    contain: true,
  },
  {
    id: 'art-summer',
    artist: 'Chibi Sample 02 (Demo)',
    category: 'chibi',
    categoryLabel: 'Q版',
    src: media.images['art-summer'].src,
    fullSrc: media.images['art-summer-full'].src,
    width: media.images['art-summer'].width,
    height: media.images['art-summer'].height,
    contain: true,
  },
];

export type PlatformIcon = 'bilibili' | 'douyin' | 'x' | 'qq';

export interface FriendLink {
  id: string;
  name: string;
  platform: string;
  description: string;
  tooltip?: string;
  href?: string;
  copyValue?: string;
  avatar?: string;
  rss?: string;
  accentColor?: string;
  icon?: PlatformIcon;
}

export interface FriendGroup {
  id: string;
  title: string;
  en: string;
  description: string;
  items: FriendLink[];
}

export const SITE_CARD = {
  name: 'Cloud Prism Demo',
  url: 'https://example.com',
  description: 'A serene dual-theme personal website template built with Astro 5.',
  avatar: '/media/connect-avatar.svg',
};

/**
 * Friend links data.
 * Append new entries inside the `friends` group `items` array.
 */
export const FRIEND_GROUPS: FriendGroup[] = [
  {
    id: 'community',
    title: '常驻平台',
    en: 'Channels',
    description: 'Find me across platforms for videos, photos, and quick notes.',
    items: [
      {
        id: 'bili',
        name: 'Bilibili · Demo',
        platform: 'Bilibili',
        description: 'Replace with your video channel.',
        tooltip: 'Follow for updates',
        href: 'https://space.bilibili.com/',
        icon: 'bilibili',
      },
      {
        id: 'douyin',
        name: 'Douyin · Demo',
        platform: 'Douyin',
        description: 'Replace with your short-video profile.',
        tooltip: 'Say hi in the feed',
        href: 'https://www.douyin.com/',
        icon: 'douyin',
      },
      {
        id: 'x',
        name: 'X · @demo',
        platform: 'X / Twitter',
        description: 'Daily thoughts and WIP previews.',
        tooltip: '@cloudprism_demo',
        href: 'https://x.com/',
        icon: 'x',
      },
      {
        id: 'qq-connect',
        name: 'QQ Contact',
        platform: 'Copy QQ',
        description: 'Click to copy sample QQ: 100000000.',
        tooltip: 'Click to copy',
        copyValue: '100000000',
        icon: 'qq',
      },
    ],
  },
  {
    id: 'friends',
    title: '我的伙伴们',
    en: 'Friends',
    description: 'Example friend-link cards — replace with your friends’ sites.',
    items: [
      {
        id: 'demo-friend-1',
        name: 'Horizon Notes',
        platform: 'horizon.example.com',
        description: 'Minimal essays on typography, photography, and quiet software.',
        href: 'https://example.com',
        avatar: '/media/connect-avatar.svg',
        accentColor: '#6CC0F5',
      },
      {
        id: 'demo-friend-2',
        name: 'Amber Lab',
        platform: 'amber.example.com',
        description: 'Weekend hardware hacks, shaders, and tiny open-source tools.',
        href: 'https://example.com',
        avatar: '/media/avatar-l2d.svg',
        accentColor: '#E8AD36',
      },
      {
        id: 'demo-friend-3',
        name: 'Mist Atelier',
        platform: 'mist.example.com',
        description: 'Illustrations, character palettes, and zines made with care.',
        href: 'https://example.com',
        avatar: '/media/cloud-star.svg',
        accentColor: '#98ACCE',
      },
    ],
  },
];

export const GUESTBOOK_CONFIG = {
  mode: 'd1-moderated' as const,
  maxLength: 500,
  storageKey: 'cloud-prism-guestbook-local-v1',
};

export const MEDIA = media;
