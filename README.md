# Johann Camiloaga — Portfolio

Personal portfolio website built with **Astro 5** and strict TypeScript, showcasing profile, experience, skills, projects, education, and a contact form.

Live site: [https://jgcamiloaga.me](https://jgcamiloaga.me)

## Highlights

- **Static-first Astro 5** site with HTML/CSS/JS minification (`terser`).
- **Strict TypeScript** extending `astro/tsconfigs/strict`.
- **Modular DDD-inspired architecture** organized into `domain`, `infrastructure`, and `ui` layers per feature module.
- **Bilingual i18n** supporting Spanish (`es`, default at `/`) and English (`en` at `/en/`), plus a custom bilingual **404 page** (`noindex, follow`).
- **18 skills & tagged projects** — crisp SVG/WebP skill icons in a balanced grid and brutalist tech-stack tags on every project card.
- **SEO ready** with `@astrojs/sitemap`, `hreflang` alternates, Open Graph metadata, and Schema.org JSON-LD.
- **Performance & accessibility** — `IntersectionObserver`-driven reveal animations, paused off-screen particles, full `prefers-reduced-motion` support, skip-to-content link, global `:focus-visible` keyboard focus support, and semantic controls.
- **Accessible contact form** with inline validation (`role="alert"` / `aria-live="assertive"`), `_gotcha` honeypot spam protection, submitting/loading state, direct email quick-copy button, and Formspree integration.
- **Native Node unit tests & CI** — zero external test frameworks, verified automatically via GitHub Actions (`.github/workflows/ci.yml`).

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml
├── public/
│   ├── resources/
│   │   └── cv/
│   │       ├── CV_JohannCamiloaga.pdf
│   │       └── CV_JohannCamiloaga_EN.pdf
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── robots.txt
│   ├── site.webmanifest
│   ├── social-share.webp
│   └── social-share-en.webp
├── src/
│   ├── assets/
│   │   └── img/
│   │       ├── projects/
│   │       │   ├── foodly.webp
│   │       │   ├── newtonsquest.webp
│   │       │   ├── sales-system.webp
│   │       │   └── zoonika.webp
│   │       ├── skills/
│   │       └── profile.webp
│   ├── content/
│   │   ├── experience/
│   │   │   ├── inversiones-madrisqui.md
│   │   │   └── millennium-mobility.md
│   │   ├── projects/
│   │   │   ├── foodly.md
│   │   │   ├── newtonsquest.md
│   │   │   ├── sales-system.md
│   │   │   └── zoonika.md
│   │   ├── skills/
│   │   │   └── *.md
│   │   └── config.ts
│   ├── layouts/
│   │   └── Layout.astro
│   ├── modules/
│   │   ├── contact/
│   │   │   ├── domain/
│   │   │   ├── infrastructure/
│   │   │   └── ui/
│   │   ├── education/
│   │   │   ├── domain/
│   │   │   ├── infrastructure/
│   │   │   └── ui/
│   │   ├── experience/
│   │   │   ├── domain/
│   │   │   ├── infrastructure/
│   │   │   └── ui/
│   │   ├── projects/
│   │   │   ├── domain/
│   │   │   ├── infrastructure/
│   │   │   └── ui/
│   │   └── skills/
│   │       ├── domain/
│   │       ├── infrastructure/
│   │       └── ui/
│   ├── pages/
│   │   ├── en/
│   │   │   └── index.astro
│   │   ├── 404.astro
│   │   └── index.astro
│   ├── shared/
│   │   ├── i18n/
│   │   ├── scripts/
│   │   ├── styles/
│   │   └── ui/
│   ├── styles/
│   │   └── main.css
│   └── env.d.ts
├── tests/
│   ├── contactMessage.test.ts
│   └── dateRange.test.ts
├── .env.example
├── astro.config.ts
├── LICENSE
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
└── tsconfig.json
```

## Requirements

- **Node.js** 20+ (24+ recommended for running native TypeScript tests with `pnpm test`)
- **pnpm**

## Local Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a local environment file from `.env.example` and set your Formspree endpoint:

   ```bash
   cp .env.example .env
   ```

   ```env
   PUBLIC_FORMSPREE_URL=https://formspree.io/f/your-form-id
   ```

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open `http://localhost:4321` (Spanish) or `http://localhost:4321/en/` (English).

## Available Scripts

| Command | Description |
| :-- | :-- |
| `pnpm dev` | Start the local Astro dev server |
| `pnpm build` | Build the production static site into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm check` | Run Astro and TypeScript diagnostics |
| `pnpm test` | Run domain unit tests with Node's built-in test runner |
| `pnpm astro --help` | Display Astro CLI help |

## Content & i18n Management

- **Collections (`src/content/`)**: Experience, projects (with `tags`), and 18 skills are defined as Markdown entries validated by Zod schemas in `src/content/config.ts`. To add an entry, create a new `.md` file following the existing frontmatter format.
- **Translations (`src/shared/i18n/`)**: UI copy, localized entry overrides, and metadata live in `es.json` and `en.json`. Routing is configured in `astro.config.ts` with `es` as the unprefixed default locale (`/`) and `en` served at `/en/`.

## Build & Deployment

```bash
pnpm check
pnpm test
pnpm build
```

The static output is generated in `dist/` and can be deployed to any static host (e.g., Netlify, Vercel, Cloudflare Pages, or GitHub Pages). Ensure `PUBLIC_FORMSPREE_URL` is configured in the hosting provider's build environment.

GitHub Actions (`.github/workflows/ci.yml`) automatically runs `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test`, and `pnpm build` on pushes to `main`/`master` and pull requests using Node.js 24.

## License

This project is licensed under the [MIT License](LICENSE).
