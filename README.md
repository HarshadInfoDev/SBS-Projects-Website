# SBS PROJECTS — Website

Premium website for **SBS PROJECTS** (interior design, furniture and turnkey projects, Ahmedabad).
Built with **Angular 22** (standalone components, signals, zoneless, SCSS), prerendered to static HTML for speed and SEO.

**Live site:** https://harshadinfodev.github.io/SBS-Projects-Website/

---

## Updating content (no coding needed)

All business content lives in `src/app/data/`. Edit a file, push to `main`, and the site redeploys automatically in ~2 minutes.

| What to change | File |
| --- | --- |
| Phone numbers, WhatsApp, email, addresses, working hours, **social media links**, domain | `site.config.ts` |
| **All photos and videos** (hero, services, projects, gallery, banners, YouTube link) | `media.config.ts` |
| Services | `services.data.ts` |
| Projects / portfolio (name, type, year, area, featured) | `projects.data.ts` |
| Packages, prices, comparison table, FAQs | `packages.data.ts` |
| Budget-planner rates (sample values today) | `estimator.config.ts` |
| Gallery items and categories | `gallery.data.ts` |
| Hero slides, testimonials, About text, process steps | `content.data.ts` |

### Replacing a photo
1. Copy your photo into `public/images/` (e.g. `public/images/projects/villa-living.jpg`). JPG/WebP, about 2000px wide, under 500 KB is ideal.
2. In `media.config.ts`, change that entry's `src` to `'/images/projects/villa-living.jpg'`.

If a photo is missing or fails to load, the site shows a neat labelled placeholder instead of a broken image.

### Adding the YouTube video
In `media.config.ts` → `VIDEOS.showreel.youtube`, paste the full YouTube link. The player loads only when a visitor presses play.

### Before launch — samples stay hidden until they are real
`showSampleContent: false` in `site.config.ts` hides everything that is still a sample. Each part appears by itself once its real content is in place, so the switch can stay `false`:

- Package prices and inclusions → `packages.data.ts`, then set `PACKAGES_ARE_SAMPLE = false`
- Budget-planner rates → `estimator.config.ts`, then set `ratesAreSample: false` (until then the planner says its figures are examples; `enabled: false` hides it)
- Testimonials → `content.data.ts`, set `isSample: false`
- Project names / years / areas → `projects.data.ts` (a project shows when no `[brackets]` are left in it)
- Social media URLs (icons show for full profile addresses only), working hours, `stats` → `site.config.ts`
- Founder story; mission and vision (then set `missionVisionAreDrafts: false`) → `content.data.ts`
- All stock photos → `media.config.ts`. Stock photos carry an "Illustrative photo" label; your own photos do not.

To preview the samples on your own computer, set `showSampleContent: true`. Do not push that change.

## Enquiry form
**Recommended setup (2 minutes, free):** go to https://web3forms.com, enter `contactsbsprojects@gmail.com`, and copy the access key they email you into `SITE.enquiry.web3formsAccessKey` in `site.config.ts`. From then on every enquiry is emailed to you instantly (free plan: 250 enquiries/month) and the visitor sees a "we've received your enquiry" confirmation.

Until a key is added, the form validates the details and opens WhatsApp (to +91 97251 16224) with everything pre-filled; the visitor must tap **Send** in WhatsApp, and the page tells them so, with call and email fallbacks.

## SEO
- Every page sets its own title, description, canonical URL, social preview and structured data in its `.ts` file (search for `SeoService`).
- **Google Search Console:** choose "URL prefix" → `https://harshadinfodev.github.io/SBS-Projects-Website/` → "HTML tag" method; paste only the code into `googleSiteVerification` in `site.config.ts`, push, then click Verify.
- **Service areas:** list only the areas you really serve in `areasServed` (`site.config.ts`).
- **Guides:** add articles in `src/app/data/articles.data.ts` and add each new URL to `public/sitemap.xml`.
- **Photos for SEO:** name real photo files descriptively, e.g. `3bhk-living-room-chandlodiya-ahmedabad.jpg`, and write an honest `alt` describing the photo.

## Features
- 7 pages: Home, About, Services, Projects, Packages, Gallery, Contact (+ 404)
- Hero slider with Ken Burns motion, design→reality comparison slider, interactive budget planner, video showcase
- Project & gallery filters, full-screen photo viewer (keyboard + swipe), FAQ accordion, package comparison table
- Validated enquiry form, click-to-call, WhatsApp everywhere, mobile quick-contact bar, on-demand Google Maps
- SEO: prerendered HTML, per-page titles/descriptions, Open Graph, canonical URLs, LocalBusiness JSON-LD, sitemap, robots.txt
- Accessibility: semantic landmarks, skip link, labelled controls, focus styles, reduced-motion support

## Development
```bash
npm install
npm start            # http://localhost:4200
npm run build        # production build → dist/sbs-projects-website/browser
```

## Project structure
```
src/app/
  core/        SEO service, image loader
  data/        ← all editable content and configuration
  shared/      reusable components (header, footer, cards, lightbox, forms, sliders…) and directives
  pages/       one folder per page (lazy-loaded)
src/styles/    design tokens (colours, fonts, spacing), base styles, utilities
public/        favicon, robots.txt, sitemap.xml, your images
```

## Deployment
Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.

To move to Netlify or Vercel later: build command `npx ng build`, publish directory `dist/sbs-projects-website/browser`.
When you get a custom domain, update `SITE.url` in `site.config.ts`, `public/robots.txt` and `public/sitemap.xml`.
