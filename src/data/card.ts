import { SITE, MEDIA } from './site';

export interface CardFact {
  labelKey: string;
  label: string;
  value: string;
  sub?: string;
}

export interface CardQuote {
  text: string;
  subtext?: string;
  author: string;
  accent: 'azure' | 'gold';
}

export interface CardLinkItem {
  label: string;
  value: string;
  href?: string;
  copyValue?: string;
}

export interface CardGameGroup {
  genreKey: string;
  genre: string;
  games: string[];
}

export type DeviceIconType =
  | 's5m2'
  | 'lens2460'
  | 'nx500'
  | 'a7000'
  | 'filmroll'
  | 'rs4'
  | 'laptop'
  | 'iphone';

export interface CardDeviceEntry {
  name: string;
  nameEn?: string;
  main: boolean;
  notes: string[];
  notesEn?: string[];
}

export interface CardDeviceItem {
  icon: DeviceIconType;
  category: string;
  categoryEn?: string;
  entries: CardDeviceEntry[];
}

export interface CardSkillItem {
  name: string;
  nameEn?: string;
  level: 'proficient' | 'enthusiast' | 'amateur';
  levelKey?: string;
  levelLabel: string;
}

export interface CardInterestBar {
  name: string;
  nameEn?: string;
  label: string;
  pct: number;
  tone: 'prism' | 'azure' | 'gold' | 'slate';
}

export const DEVICE_LEGEND_SYMBOLS = {
  main: 'blossom',
  secondary: '○',
} as const;

export const PROFILE_CARD = {
  avatar: MEDIA.images['connect-avatar'],
  name: 'Aoi Sora',
  englishName: 'Cloud Prism · Demo Profile',
  motto: 'Light drifts through low-poly clouds — a quiet corner on the web.',
  bio: 'An example profile card included with Cloud Prism. Replace these entries in src/data/card.ts with your own story, gear, skills, and favorite quotes.',

  facts: [
    { labelKey: 'card.factMbti', label: 'MBTI', value: 'INFP-T', sub: 'Replace with yours' },
    { labelKey: 'card.factBirthday', label: '生日', value: '01 / 01' },
    { labelKey: 'card.factRegion', label: '常驻地区', value: 'Your City' },
    { labelKey: 'card.factEdu', label: '毕业院校', value: 'Example University', sub: 'Design & Media' },
  ] as CardFact[],

  quotes: [
    {
      text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
      author: 'John Maeda',
      accent: 'azure',
    },
    {
      text: 'Keep a small place on the internet that still feels like home.',
      subtext: 'Replace with your favorite lyric or motto.',
      author: 'Cloud Prism Template',
      accent: 'gold',
    },
  ] as CardQuote[],

  persona: {
    species: 'Cloud Sprite',
    speciesFootnote: 'An example persona note you can customize or hide.',
    fursuit: {
      title: 'Studio / Maker Credit',
      maker: 'Maker: Example Studio',
      qq: '100000000',
    },
    triviaTitle: 'About the Name',
    triviaParagraphs: [
      'Share the origin story behind your handle, brand, or character name right here.',
      'This card layout supports multi-paragraph notes with comfortable reading measure in both Day and Night themes.',
    ],
  },

  socials: [
    ...SITE.socials.map((s) => ({
      label: s.name,
      value: s.handle,
      href: s.href,
    })),
    {
      label: 'GitHub',
      value: SITE.githubUser,
      href: SITE.githubUrl,
    },
    {
      label: 'Email',
      value: 'hello@example.com',
      href: 'mailto:hello@example.com',
      copyValue: 'hello@example.com',
    },
    {
      label: 'QQ',
      value: SITE.qq,
      copyValue: SITE.qq,
    },
  ] as CardLinkItem[],

  gameGroups: [
    {
      genreKey: 'card.gameFps',
      genre: 'FPS / 竞技',
      games: ['Sample Shooter A', 'Sample Arena B'],
    },
    {
      genreKey: 'card.gameRhythm',
      genre: '音游',
      games: ['Rhythm Arcade Demo', 'Piano Tap Demo'],
    },
    {
      genreKey: 'card.gameStrategy',
      genre: '即时战略 / 策略',
      games: ['Classic RTS Demo', 'Deckbuilder Demo'],
    },
    {
      genreKey: 'card.gameSandbox',
      genre: '沙盒 / 休闲',
      games: ['Sandbox World', 'Cozy Valley'],
    },
  ] as CardGameGroup[],

  devices: [
    {
      icon: 's5m2',
      category: '主力微单',
      entries: [
        { name: 'Mirrorless Camera Body', main: true, notes: ['Primary hybrid camera'] },
      ],
    },
    {
      icon: 'lens2460',
      category: '常用镜头',
      entries: [
        { name: '24-70mm F2.8 Standard Zoom', main: true, notes: ['Everyday workhorse'] },
        { name: '50mm F1.8 Prime', main: true, notes: ['Portraits & low light'] },
      ],
    },
    {
      icon: 'nx500',
      category: '随身微单',
      entries: [
        { name: 'Compact APS-C Body', main: true, notes: ['Pocket travel camera'] },
      ],
    },
    {
      icon: 'a7000',
      category: '胶片单反',
      entries: [
        { name: 'Classic 35mm SLR', main: true, notes: ['Analog weekends'] },
      ],
    },
    {
      icon: 'filmroll',
      category: '常用胶卷',
      entries: [
        { name: 'ISO 400 Color Negative', main: true, notes: ['Balanced grain & tones'] },
      ],
    },
    {
      icon: 'rs4',
      category: '稳定器',
      entries: [
        { name: '3-Axis Camera Gimbal', main: true, notes: ['Smooth handheld video'] },
      ],
    },
    {
      icon: 'laptop',
      category: '笔记本电脑',
      entries: [
        {
          name: 'Workstation Laptop',
          main: true,
          notes: ['32GB RAM · Dedicated GPU'],
        },
      ],
    },
    {
      icon: 'iphone',
      category: '主力手机',
      entries: [
        { name: 'Everyday Smartphone', main: true, notes: ['Quick snaps & notes'] },
      ],
    },
  ] as CardDeviceItem[],

  skills: [
    { name: 'Photography', level: 'proficient', levelLabel: 'Proficient' },
    { name: 'Web Design', level: 'enthusiast', levelLabel: 'Enthusiast' },
    { name: 'Video Editing', level: 'enthusiast', levelLabel: 'Enthusiast' },
    { name: 'Writing', level: 'enthusiast', levelLabel: 'Enthusiast' },
    { name: 'Graphic Design', level: 'amateur', levelLabel: 'Hobbyist' },
    { name: 'Open Source', level: 'amateur', levelLabel: 'Hobbyist' },
  ] as CardSkillItem[],

  interests: {
    bars: [
      { name: 'Design', label: '96%', pct: 96, tone: 'prism' },
      { name: 'Photography', label: '', pct: 90, tone: 'azure' },
      { name: 'Music', label: '', pct: 84, tone: 'azure' },
      { name: 'Tinkering', label: '', pct: 78, tone: 'azure' },
      { name: 'Coffee', label: '', pct: 70, tone: 'gold' },
    ] as CardInterestBar[],
    tasteNote: 'Customize interest bars and colors in src/data/card.ts.',
  },

  befriendingNotes: [
    'Friendly and happy to chat about creative tools, cameras, and static sites.',
    'Always open to swapping friend links — leave a message in the guestbook.',
    'Replace these notes with your own quick intro.',
  ],
};
