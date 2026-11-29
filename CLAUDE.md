# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Dvir Studio: a Hebrew (RTL) hub site listing the apps and games the owner has built. Vite + React 18 SPA, deployed on Vercel (Hobby, free) at https://dvir-studio.vercel.app from the `main` branch of `nlpist-master/dvir-studio`. Every push to `main` deploys automatically. Audience: recruiters, the owner's community, and the public, so it must look professional and work well on phones.

## Commands

```
npm install
npm run dev       # dev server
npm run build     # production build to dist/
npm run preview   # serve dist/ locally (port 4173)
```

There are no tests or linter. Verify a change by running `npm run build` and checking the affected pages in the preview.

## Architecture

**Content is data, not code.** Each app is one Markdown file, `src/content/apps/<slug>.md`. The **file name is the slug**, and the slug is also the public URL: `/<slug>`. The YAML front matter holds the fields (`title`, `category`, `emoji`, `status` = `live` | `building`, `pricing` = `free` | `paid` (required; shown as a badge, the build fails without it), `featured`, `description` (one-line card text), `tech` (list; empty hides the tech section), `image` (screenshot, `/screenshots/<file>` in `public/`), `icon` (optional URL of a square icon: card thumbnail, centered on the app page cover, and the WhatsApp og:image; priority for og:image is icon > image > `og-default.png`; without either, an emoji tile), `url`, `github`). The Markdown body is the long description. `src/content/catalog.json` holds `categories` and `order` (a list of slugs; apps missing from it sort last). Site-wide text (brand, about, links, email) is in `src/data/site.json`.

**Markdown is parsed at build time, not in the browser.** A small plugin in `vite.config.js` turns every imported `.md` into a plain JS object, using `parseAppMd` from `scripts/app-md.js` (`front-matter` + `marked`, both devDependencies). `src/data/apps.js` imports all the MD files with `import.meta.glob`, sorts them by `catalog.order`, and exports `{ categories, apps }`. App objects carry `detailsHtml` (rendered Markdown), not the raw body. Keep parsing out of the client bundle; it once added ~30KB gzip. Any new Node-side tooling (share-page generator, admin UI) should reuse `scripts/app-md.js` instead of parsing the files a second way.

**Routing.** `BrowserRouter` (react-router-dom v6) in `src/main.jsx`; the routes are in `src/App.jsx`: `/` home, `/about`, and `/:slug` app page (an unknown slug shows "not found"). `vercel.json` rewrites any path with no static file to `/index.html`. Real files in `dist/` win over the rewrite.

**Share pages (WhatsApp previews).** `npm run build` runs `vite build` and then `scripts/build-share-pages.js`, which copies `dist/index.html` to `dist/<slug>/index.html` for each app, with the app's own `<title>`, description, and Open Graph tags. Image URLs are absolute (`site.json` → `url`); an app with no `image` uses `public/og-default.png` (1200×630). The script fails the build if a slug isn't lowercase-kebab or collides with a reserved path (`about`, `admin`, `assets`, `screenshots`, or any name in `public/`). Note: `vite preview` serves these only with a trailing slash (`/bodyland/`); Vercel serves them at `/bodyland`.

The whole UI is in `src/App.jsx`, styled by `src/styles.css` (dark theme, CSS variables on `:root`). The "launch" button opens the real app in a new tab; apps are never embedded or proxied under this domain.

## Roadmap (agreed with the owner, done in approved stages)

Stages 1 to 3d are done (Git, Vercel, clean URLs, MD content, share pages, navigation, texts, pricing badge). 3e: app cards become compact rows (thumbnail on the right, big title, small description), and the default share image is redesigned so WhatsApp's square center crop stays readable (WhatsApp shows a small square thumbnail on desktop). 4: local-only admin UI (`npm run admin`, bound to localhost, outside the Vite build) that edits the MD and catalog files, processes screenshots to 16:9 in `public/screenshots` in the browser (canvas), also generates a per-app share image from the screenshot with a small "D" badge (centered for the square crop) used as that app's og:image, and runs git commit/push after a click confirmation. 5 (optional): Playwright screenshots. 6: favicon and logo (an English "Dvir Studio" wordmark with a "D" mark), a default share image, Hebrew meta tags, accessibility and mobile performance, and the major upgrades of react-router-dom and vite to clear the `npm audit` warnings.

## Working rules for this repo

- Everything must stay free: no paid services or dependencies that need an account or card.
- Minimal diffs; explain the reason behind each decision. Work stage by stage: build, show what changed, and wait for approval before pushing or moving on.
- Never invent app content (descriptions, tech stacks, capabilities). Ask the owner when information is missing.
- Don't change deployment settings (`vercel.json`, Vercel project settings) or secrets without explicit approval.
- UI text is Hebrew and RTL by default.
- The owner's Windows machine has an Application Control policy that blocks native Node addons (`sharp` failed with ERR_DLOPEN_FAILED). Don't try to bypass it; use pure-JS tools or the browser (canvas) for image work.
