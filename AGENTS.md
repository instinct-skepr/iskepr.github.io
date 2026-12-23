# iskepr.github.io (skepr.me) - Agent Guide

Personal portfolio and project showcase for Mohamed Sayed (محمد سيد). Next.js App Router, deployed on Cloudflare Workers with OpenNext, live at `https://skepr.me`. Arabic-first, `dir="rtl"`, no CMS: the project list is a JSON file and the artwork lives in each project's own repository.

## Language
Reply to the owner in Arabic. Code, paths, commits and technical terms stay in English. Comments in code: Arabic, one line, only when the reason is not obvious from the code itself.

## Read this first (save tokens)
- Everything the site shows about a project comes from `src/data/projects.json` plus that repo's `.skepr_res/` folder. Read the JSON entry before touching a project page.
- The data layer is one file: `src/lib/projects.js`. Do not resolve project assets anywhere else.
- Never read: `node_modules/`, `.next/`, `public/imgs/*/` binaries, `package-lock.json`.
- Styles live in `src/scss`: `Main.scss` is the entry sheet and imports `components.scss`, `globals.css` sits beside it. Tailwind is v4 and configured through PostCSS, there is no `tailwind.config`.

## Repository map
| Path | What |
|---|---|
| `src/app/layout.jsx` | Root shell: fonts, `metadata` (title template, OG, Twitter, icons, manifest), JSON-LD Person + WebSite, GA behind `NEXT_PUBLIC_GA_ID` |
| `src/app/page.jsx` | Home: `getProjectCards()` then `HomeView` |
| `src/app/Work/page.jsx` | All projects grid + the "لنعمل معاً" block |
| `src/app/Work/[project]/layout.jsx` | `generateMetadata` per project (title, description, OG image) and the data fetch |
| `src/app/Work/[project]/page.jsx` | Project page: hero, icon, download/look link, screenshot strip, README, next project |
| `src/app/Work/[project]/layout/swipe.jsx` | Screenshot strip; card width follows the number of screenshots |
| `src/app/api/contact/route.js` | Contact form endpoint: same-origin check, in-memory rate limit, forwards to Telegram |
| `src/lib/projects.js` | Asset resolution, README fetch, release lookup, card enrichment |
| `src/data/projects.json` | The project list. Order here is the order everywhere |
| `src/layout/Home/` | `first` (hero), `about`, `projects`, `contact`, `homeView` |
| `src/components/` | `header`, `footer`, `TLink`, `projectCard`, `featuredProject`, `smoothScroll`, `notify` |
| `src/utils/sendTelegram.js` | Client side of the contact form: posts to `/api/contact`, shows the popup |
| `public/imgs/` | Bundled fallback artwork per project, the portrait, the hero background |
| `public/imgs/og/` | Pre-rendered 1200x630 JPEG social cards, one per project |
| `public/Fonts/` | `زعتر.otf` (display, brand mark only) and `ibm.ttf` |

## The projects data layer
- Assets come from the project's repo, not from this one: `<repo>/.skepr_res/icon.webp` and `<repo>/.skepr_res/screenshots/1.webp, 2.webp, ...`. Change an icon in the project repo and the site picks it up on the next revalidation (1 hour).
- Two resolution paths, in order: the git trees API when `GITHUB_TOKEN` is set in the build environment (the real file list decides what a project has), then HEAD probes against `raw.githubusercontent.com` (no hourly API budget, but it has to bound itself: `MAX_SHOTS`, `MISS_LIMIT`). A failed probe is `unknown`, never "no more screenshots".
- Every project also has bundled artwork under `public/imgs/<repoName>/`, used when the repo has nothing or the lookup fails. The site must never render a project with no images.
- A card is `{...projectJsonEntry, icon, shots, release, assetsFromRepo}`. Add fields to the JSON, not to the component.
- `featured: <number>` in the JSON makes a project a full-width row on the home page, ordered by the number. The home page shows the first two only (`Projects` slices the featured list to 2); a third featured project still renders as an ordinary card. `ogImage` is its social card. Both are optional; the components fall back sensibly.

## Design system (start every UI task here)
The look is fixed. Do not restyle, re-palette or re-type it without the owner asking.

- **Palette:** `--background: #171717`, `--foreground: #fff`, `--lightgreen: #05ff2d` for one accent at a time, `--yello` for the quote marks. No new colours.
- **Surfaces:** `.GlassBG` (blur 3px, 1px `#fff1` border, 20px radius) is the only card/pill style. Buttons either use it or are a solid white pill with `#171717` text for the primary action.
- **Type:** IBM Plex Sans Arabic, weights 400/500/700 only (each weight becomes a preloaded woff2 in both subsets, so adding one costs the first paint). Display font `za3tar` is for the brand mark only: it is decorative and unreadable at paragraph sizes.
- **Sections:** `section { min-height: 100vh }` comes from `Main.scss`. The home page alternates full-height blocks: hero, about, projects, contact.
- **Cards:** one card component (`projectCard`) for grids and one row component (`featuredProject`) for featured work. The home page uses both; `/Work` uses `projectCard` only and never renders `featuredProject`.
- **Hero:** the name SVG, the positioning line and the two CTAs sit in the flow above the portrait (`.hero-copy`), never laid across the photo. `#first::after` is the top scrim that keeps white text legible over the photo; `#first::before` is the bottom fade into the page. Keep both.
- **RTL:** the document is `dir="rtl"`. Tailwind's `left/right` are physical, so check which side a thing lands on. Forward arrows point left (`←`).
- **Motion:** no global `transition` on `*`. One entrance per block, `prefers-reduced-motion` respected in CSS and in JS (`smoothScroll`, every `Aos.init`). No carousels: content must not be hidden behind a swipe.

## Copy and Arabic
- Write `آخر` not `أخر`. There is no automated check, so read the diff.
- Headings and labels: plain Arabic, no bullet characters baked into link text.
- Body copy: no tashkeel. The about paragraph is still fully vocalized, which the owner has not ruled on; do not add more of it.
- Form labels are real `<label>` elements tied to their input, and they are names, not numbered questions.
- Placeholders show real, complete values. A truncated phone number is a bug.
- Do not invent numbers, users, clients or availability. If a claim is not in `projects.json` or the owner's own words, it does not go on the site.

## SEO, metadata and social
- Site metadata lives in `src/app/layout.jsx`; per-project metadata in `src/app/Work/[project]/layout.jsx`. Both are server-side.
- Social cards are pre-rendered 1200x630 JPEGs (`public/imgs/og.jpg`, `public/imgs/og/<repoName>.jpg`). WhatsApp, X, LinkedIn and Facebook do not reliably render WebP previews, and the declared width/height must match the file.
- Every file named in `metadata` must resolve in the build, either from `public/` or from the app folder (the site icon lives at `src/app/icon.png`). A metadata entry pointing at a missing file is a 404 in the console and a broken tab icon.
- `manifest.json` and the icons are real files in `public/`, not placeholders.
- `robots.txt` and `sitemap.xml` are generated by `src/app/robots.js` and `src/app/sitemap.js`.

## Performance
- Photos are WebP, no PNG heroes. `next/image` with explicit `width`/`height`, `sizes` where the rendered width varies, and `priority` only on the LCP image.
- No splash screen and no navigation overlay: the site renders immediately and links navigate immediately.
- Images are unoptimized (`next.config.mjs`) because the sources are already sized; do not add a loader without checking the Cloudflare build.

## Red lines
- Never commit to `main` and never merge. Work on a branch, open a PR, and let the owner merge. Same for anything that rewrites history.
- Never put the Telegram bot token in the client. It lives only in `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` on the server; the endpoint returns 503 when they are missing, which means the form is dead until they are set.
- Never hardcode the CV link. It comes from an environment variable and the button does not render without it.
- No secrets in the repo. No analytics beyond `NEXT_PUBLIC_GA_ID`.
- Do not add a dependency for something the App Router already does.

## Commands
```bash
npm run dev      # local
npm run build    # must pass before a PR is called done
npm run start
```
There are no tests. Verification is: `npm run build` clean, the changed page checked at 1280 and 390, and the console free of 404s.

## Git, deploy and review
- Branch off `main`, open a PR against `main`. One PR per piece of work; related fixes go together.
- `main` deploys the real site to Cloudflare (skepr.me). The `host` branch is only a redirect stub served by GitHub Pages; do not touch it.
- Build environment: `GITHUB_TOKEN` (project assets from the repo metadata path), `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_GA_ID`. Without `GITHUB_TOKEN` the site falls back to HEAD probes, which works but is slower and bounded.
- The owner runs every diff through several AI reviewers and expects each note judged on its merits: apply the right ones, reject the wrong ones with a one-line reason. All notes resolved before the work is called done.

## Known deviations (do not copy them, fix only when asked)
- The contact endpoint is not configured in production, so the form currently fails for visitors.
- The CV button is planned but not built; it waits on the owner's decision about where the document lives.
- `swiper` is still in `package.json` although nothing imports it any more.
- `meta keywords` in `layout.jsx` is kept for legacy reasons; Google ignores it.
- There is no English version of the site, only `lang="ar"`.
