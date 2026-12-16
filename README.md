# REALRAPPER109 — Showcase Website

Static site for the Brazilian streetwear brand **REALRAPPER109**. No e-commerce — brand manifesto, collections gallery, and about page.

## Stack

- **Astro 5** + **Tailwind CSS 4** (CSS-first `@theme`)
- **Tinos** (serif, Google Fonts) — headings & body
- Monochrome palette + brand blue `#2563EB`
- Static output → `dist/` (deploy anywhere: Netlify, Vercel, Cloudflare Pages, GitHub Pages)

## Commands

```bash
npm install          # install deps
npm run dev          # dev server at http://localhost:4321
npm run build        # production build to ./dist/
npm run preview      # preview dist/ locally
```

## Project Structure

```
src/
├── pages/
│   ├── index.astro              # Home: hero (video), manifesto, featured collection
│   ├── colecoes/index.astro     # Collections index
│   ├── colecoes/[slug].astro    # Collection detail + piece gallery
│   └── sobre.astro              # About: manifesto, values, editorial
├── components/
│   ├── Header.astro             # Fixed header + logo + nav
│   ├── Footer.astro             # Logo + copyright + social links
│   ├── HeroSection.astro        # Full-bleed video/photo hero
│   ├── CollectionCard.astro     # Collection teaser card
│   └── PieceCard.astro          # Piece card in gallery
├── data/
│   └── collections.js           # All content data (manifest, collections, pieces)
├── layouts/
│   └── Layout.astro             # Base HTML, fonts, reveal script
└── styles/
    └── global.css               # Tailwind @theme tokens + base styles
public/
├── images/                      # 7 photos + logo (PNG, transparent)
└── videos/
    └── filme.mov                # Hero background video
```

## Content (edit in `src/data/collections.js`)

- `siteName` — brand string `REALRAPPER109`
- `manifest` — brand manifesto text (shown on Home + About)
- `values` — 3 pillars (Feito à mão, Edições limitadas, Identidade própria)
- `collections[]` — each with `slug`, `name`, `year`, `description`, `cover`, `pieces[]`

## Deploy

Any static host. Example (Netlify):
- Build command: `npm run build`
- Publish directory: `dist`
- No env vars required.

---

*Generated with Astro. No CMS, no database — just files.*
