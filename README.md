# Cloud Prism Astro

![Cloud Prism Astro Preview](./docs/poster.png)

A serene, dual-theme personal website template built with **Astro 5 + React 19 + TypeScript 5.8 + Cloudflare Pages & D1**.  
一套基于 **Astro 5 + React 19 + TypeScript 5.8 + Cloudflare Pages & D1** 的双主题棱镜浮云个人站开源模板。

> **License / 协议**：[MIT-NC (No Claude)](./LICENSE) — Standard MIT terms with attribution, plus a No-Claude restriction prohibiting Anthropic / Claude from accessing, training on, or using this software without written authorization.  
> 标准 MIT 授权（需保留版权声明与页脚 `Theme: Cloud Prism by Katsiy` 署名），并附带 No-Claude 限制条款：未经书面授权，禁止 Anthropic / Claude 访问、抓取、训练或以任何形式使用本仓库内容。

---

## ✨ Features / 核心特性 (v2.0)

- **Vista Silk Aurora + Crystal Prism Background / 双层极光与晶格棱镜背景**
  - Layer 0: 0.5x DPR WebGL silky **Vista Aurora** shader (Day 100% / Night 43%, zero harsh beams).
  - Layer 1: 5-stop iridescent dynamic triangulated **Crystal Prism** mesh with diamond intersection glints and adaptive 60fps/30fps loop (`PrismClouds.astro`).
- **Dual Theme, Fluent Quartz Acrylic & View Transitions / 双主题、石英亚克力与切屏动效**
  - *Daylight (晴云昼)* & *Starlight (星夜梦)* palettes with **WCAG AA** contrast calibration and **44px** mobile touch targets (`src/styles/tokens.css`, `src/styles/global.css`).
  - Circular **View Transition** reveal on theme switch + soft drifting **Cloud Curtain** page transition.
- **Interactive Visual Components / 交互视觉组件**
  - `TiltPassCard.tsx`: 3D holographic foil tilt card (supports mouse & touch).
  - `PaletteStrip.tsx`: Interactive character / brand color palette strip with click-to-copy hex.
  - `LightboxModal.tsx`: Responsive photography lightbox with keyboard navigation.
  - `CopyFieldButton.tsx` / `CopyQQButton.tsx`: One-click copy helpers.
  - `BackToTop.astro` & `CursorHalo.astro`.
- **Zero-Flash 4-Language Switcher / 四语言零闪烁切换**
  - `zh-CN` / `zh-TW` / `ja` / `en` persisted in `localStorage` and applied before first paint, plus `src/i18n/useLang.ts` React hook.
  - In English mode, primary headings and secondary subtitles automatically swap places.
- **Complete Page Templates / 完整页面模板（12 个路由）**
  - `/` Home (editorial rhythm with varied section widths), `/card` Profile Card (pass-dossier & numbered editorial layout with pure-line device silhouettes & interest bars), `/creations` Creations (Open Source + GitHub Activity + Videos + 3D Cards), `/photography`, `/gallery`, `/articles` + `/articles/[slug]`, `/friends`, `/guestbook`, `/credits` (acknowledgements & colophon), and `/404`.
- **Cloudflare Free Backend & Tooling / Cloudflare 零成本后端与工具链**
  - **D1 Moderated Guestbook**: `migrations/0001_guestbook.sql`, `functions/api/guestbook.ts`, `functions/api/guestbook/admin.ts` (honeypot spam trap, IP rate limit, SHA-256 timing-safe bearer auth, jittered anti-brute-force delay, optional `IP_HASH_SALT`).
  - **GitHub Activity Edge Proxy**: `functions/api/github-activity.ts` + `GithubActivityCard.tsx` (configurable username via `SITE.githubUser` or `GITHUB_USERNAME` env var).
  - **Security & Canonical Routing**: `functions/_middleware.ts` & `public/_headers` (baseline CSP, CORP hotlink protection, cross-origin allowlist for OG cover & friend avatar).
  - **Tiered Watermark Script**: `scripts/prepare-media.py` (converts raw art/photos into optimized WebP with tiered dual-contrast watermarks and generates `src/data/media.json`).

---

## 🚀 Quick Start / 快速开始

```bash
npm install
npm run dev      # Local dev server (http://localhost:4321)
npm run build    # Production static build -> ./dist
npm run check    # TypeScript typecheck
```

---

## 🛠️ Customization / 个性化配置

Edit the four data files in `src/data/` to replace demo content with your own:

| File | What to edit / 可配置内容 |
| :--- | :--- |
| `src/data/site.ts` | Site name, hero copy, socials, GitHub user, palette, gallery, photography, timeline, friend links |
| `src/data/card.ts` | Profile card bio, facts, quotes, gear list, skills, interest bars |
| `src/data/creations.ts` | Featured GitHub repos & fallback activity data |
| `src/data/articles.ts` | Blog/journal articles (auto-generates `/articles/<slug>`) |
| `src/styles/tokens.css` | Day & Night theme colors and typography tokens |
| `src/i18n/translations.ts` | UI copy for `zh-CN`, `zh-TW`, `ja`, and `en` |

Replace placeholder SVGs in `public/media/` with your own images (or run `python scripts/prepare-media.py` after configuring `raw-assets/`).

---

## ☁️ Cloudflare Pages + D1 Zero-Cost Deployment / 零成本部署指南

### 1. Create a D1 Database / 创建 D1 数据库

```bash
npx wrangler d1 create cloud-prism-guestbook
```

Copy the returned `database_id` into `wrangler.jsonc` (replacing `YOUR_D1_DATABASE_ID`).

### 2. Apply the Guestbook Migration / 执行数据库迁移

```bash
# Local testing
npx wrangler d1 execute cloud-prism-guestbook --local --file=./migrations/0001_guestbook.sql

# Production
npx wrangler d1 execute cloud-prism-guestbook --remote --file=./migrations/0001_guestbook.sql
```

### 3. Configure Environment Secrets / 配置环境变量

In **Cloudflare Dashboard → Pages → your-project → Settings → Environment variables** (or `.dev.vars` locally, copied from `.dev.vars.example`):

- `GUESTBOOK_ADMIN_TOKEN`: Strong random passphrase for moderating guestbook entries in `/guestbook`.
- `IP_HASH_SALT` *(optional)*: Random salt for hashing visitor IPs before rate-limit storage.
- `GITHUB_USERNAME` *(optional)*: Your GitHub username for `/api/github-activity`.
- `GITHUB_FEATURED_REPOS` *(optional)*: Comma-separated repository names to sync live star counts.

### 4. Deploy / 部署上线

Connect your GitHub repository in **Cloudflare Pages** with:
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **D1 Binding**: Variable name `DB` → select `cloud-prism-guestbook`

Or deploy directly from CLI:

```bash
npm run deploy
```

Before going live, remember to update:
- `astro.config.mjs` (`site`)
- `functions/_middleware.ts` (`CANONICAL_HOST` & `REDIRECT_HOSTS`)
- `functions/api/guestbook.ts` & `functions/api/guestbook/admin.ts` (`ALLOWED_ORIGINS`)

---

## 📁 Project Structure / 目录结构

```text
cloud-prism-astro/
├── functions/              # Cloudflare Pages Functions (Middleware, Guestbook API, GitHub Proxy)
├── migrations/             # D1 SQL schema migrations
├── public/                 # Static headers, robots.txt, favicon.svg, placeholder media/
├── scripts/                # Optional Python tiered watermark & WebP optimizer
├── src/
│   ├── components/         # Astro & React interactive components
│   ├── data/               # Centralized site/card/creations/articles/media config
│   ├── i18n/               # 4-language dictionary (zh-CN / zh-TW / ja / en)
│   ├── layouts/            # BaseLayout with zero-flash theme/lang & cloud transitions
│   ├── pages/              # Route templates
│   └── styles/             # Design tokens & global styles
├── .dev.vars.example
├── astro.config.mjs
├── LICENSE                 # MIT-NC License
└── wrangler.jsonc
```

---

## License

Released under the [MIT-NC License](./LICENSE).  
Copyright © 2026 Katsiy. Please keep the footer attribution `Theme: Cloud Prism by Katsiy`.
