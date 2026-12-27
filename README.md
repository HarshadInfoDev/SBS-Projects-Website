# SBS PROJECTS — Website

Premium website for **SBS PROJECTS** (interior design, furniture and turnkey projects, Ahmedabad).
Built with **Angular 22** (standalone components, signals, zoneless, SCSS), prerendered to static HTML for speed and SEO.

**Live site:** https://sbsprojects.in/

---

## Updating content (no coding needed)

All business content lives in `src/app/data/`. Edit a file, push to `main`, and the site redeploys automatically in ~2 minutes.

| What to change | File |
| --- | --- |
| Phone numbers, WhatsApp, email, addresses, working hours, **social media links**, domain | `site.config.ts` |
| **All photos and videos** (services, projects, gallery, banners, YouTube link) | `media.config.ts` |
| Homepage walk: room text, points of interest, finish swatches | `walkthrough.data.ts` |
| Services | `services.data.ts` |
| A page per service, and the Gota and Chandlodiya page (`/services/…/`) | `service-pages.data.ts`, links in `service-links.ts` |
| Projects / portfolio (name, type, year, area, featured) | `projects.data.ts` |
| Design concepts (3D rooms on the Projects page) | `concepts.data.ts` |
| Questions and answers (Services page) | `faqs.data.ts` |
| Budget-planner rates (sample values today) | `estimator.config.ts` |
| Gallery items and categories | `gallery.data.ts` |
| Testimonials, About text, process steps | `content.data.ts` |

### Replacing a photo
1. Copy your photo into `public/images/` (e.g. `public/images/projects/villa-living.jpg`). JPG/WebP, about 2000px wide, under 500 KB is ideal.
2. In `media.config.ts`, change that entry's `src` to `'/images/projects/villa-living.jpg'`.

If a photo is missing or fails to load, the site shows a neat labelled placeholder instead of a broken image.

### Adding the YouTube video
In `media.config.ts` → `VIDEOS.showreel.youtube`, paste the full YouTube link. The player loads only when a visitor presses play.

### Before launch — samples stay hidden until they are real
`showSampleContent: false` in `site.config.ts` hides everything that is still a sample. Each part appears by itself once its real content is in place, so the switch can stay `false`:

- Budget-planner rates → `estimator.config.ts`, then set `ratesAreSample: false` (until then the planner says its figures are examples; `enabled: false` hides it)
- Testimonials → `content.data.ts`, set `isSample: false`
- Project names / years / areas → `projects.data.ts` (a project shows when no `[brackets]` are left in it, above the design concepts, with its own page at `/projects/<id>/`; add that URL to `public/sitemap.xml`)
- Social media URLs (icons show for full profile addresses only), working hours, `stats` → `site.config.ts`
- Founder story; mission and vision (then set `missionVisionAreDrafts: false`) → `content.data.ts`
- Images → `media.config.ts`. Our own 3D renders carry a "3D visualisation" label and stock photos an "Illustrative photo" label; your own photos carry none.

To preview the samples on your own computer, set `showSampleContent: true`. Do not push that change.

## Enquiry form
**Recommended setup (2 minutes, free):** go to https://web3forms.com, enter `contactsbsprojects@gmail.com`, and copy the access key they email you into `SITE.enquiry.web3formsAccessKey` in `site.config.ts`. From then on every enquiry is emailed to you instantly (free plan: 250 enquiries/month) and the visitor sees a "we've received your enquiry" confirmation.

Until a key is added, the form validates the details and opens WhatsApp (to +91 97251 16224) with everything pre-filled; the visitor must tap **Send** in WhatsApp, and the page tells them so, with call and email fallbacks.

## SEO
- Every page sets its own title, description, canonical URL, social preview and structured data in its `.ts` file (search for `SeoService`).
- **Google Search Console:** choose "URL prefix" → `https://sbsprojects.in/` → "HTML tag" method; paste only the code into `googleSiteVerification` in `site.config.ts`, push, then click Verify.
- **Name in Google:** `searchName` in `site.config.ts` ("SBS Projects") is the site name Google is asked to show. Keep it the same as the Google Business Profile name. Office and factory addresses in the structured data come from the same file.
- **Service areas:** list only the areas you really serve in `areasServed` (`site.config.ts`).
- **Guides:** add articles in `src/app/data/articles.data.ts` and add each new URL to `public/sitemap.xml`.
- **Photos for SEO:** name real photo files descriptively, e.g. `3bhk-living-room-chandlodiya-ahmedabad.jpg`, and write an honest `alt` describing the photo.
- After each deploy, the "Notify search engines (IndexNow)" workflow tells Bing and other IndexNow engines about every page in the sitemap. Keep the 32-character `.txt` key file in `public/`; it is public by design. Google does not use IndexNow and reads the sitemap instead.

## The 3D home
The homepage opens as a walk through a 3D home: living room, kitchen, bedroom, study, then the roof lifts off to show the plan.

- **Model:** built entirely in code by `tools/scene/home.py` (Blender's Python module). Every model and texture is original, so there is nothing to license or credit.
- **Light:** path-traced in Blender Cycles and baked, so phones only have to draw the result. Reflections are captured in the browser, one probe per room.
- **Website files:** `public/scene/` (model, baked light, textures) and `public/images/renders/` (still images from the same model).
- **Code:** `src/app/scene/` draws it with Three.js; `src/app/scene/path.ts` is the camera route; `shared/components/walkthrough/` is the text, points of interest and fallbacks.
- **Screens:** the finished plan is placed in whatever space its text leaves free. If a device cannot keep up, the 3D view lowers its resolution, and returns to full sharpness if that does not help.
- **Loading:** the first frame is a normal image. Three.js and the model load after the page and fade in over it.
- **Fallbacks:** no WebGL, data saver or an error shows the same walk with still images. Reduced motion or no JavaScript shows the rooms as an ordinary page. Add `?3d=off` or `?3d=on` to the address to test.

The `plan` and `living-drawing` images were captured from the live 3D scene rather than path-traced.

To change the model and rebuild (about 1.5 hours on two CPU cores):
```bash
pip install bpy pyoidn pygltflib opencv-python-headless scipy
python tools/scene/textures.py /tmp/tex
python tools/scene/bake.py /tmp/tex /tmp/bake 32 2048
python tools/scene/pack.py /tmp/tex /tmp/bake public/scene
npx @gltf-transform/cli meshopt /tmp/bake/home-smooth.glb public/scene/home.glb --quantize-texcoord 14
python tools/scene/render.py /tmp/tex /tmp/stills 22 83
python tools/scene/web_images.py /tmp/stills public/images/renders
```

## Features
- Pages: Home, About, Services (with a page per service), Projects (with a page per room), Gallery, Contact, Ideas and guides (+ 404). The old `/packages/` address redirects to Contact.
- Scroll-driven 3D walk with points of interest and finishes to try on
- Large-plate portfolio whose images grow into the project page (browser view transitions)
- Gallery filters, full-screen viewer (keyboard and swipe), FAQ accordion, drawing-to-room comparison slider
- Budget planner on the Contact page (`/contact/#planner`)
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
  scene/       3D home: renderer, camera route, materials
  data/        ← all editable content and configuration
  shared/      reusable components (header, footer, cards, lightbox, forms, sliders…) and directives
  pages/       one folder per page (lazy-loaded)
src/styles/    design tokens (colours, fonts, spacing), base styles, utilities
public/        favicon, robots.txt, sitemap.xml, scene/ (3D files), your images
tools/         scene/ (3D model and baking), qa/ (site check)
```

## Deployment
Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`. Work on a branch and merge a pull request, so `main` only ever holds what should be live.

The commit that is live is named in the latest message on the `gh-pages` branch ("Deploy site <commit>"). After each deploy, `.github/workflows/live-check.yml` tests the live site (see Checks).

To move to Netlify or Vercel later: build command `npx ng build`, publish directory `dist/sbs-projects-website/browser`.
### Domain
The site lives at **sbsprojects.in**, set by `public/CNAME`. Do not delete that file: each deploy replaces the whole `gh-pages` branch, so without it the domain would be disconnected. GitHub Pages redirects `www.sbsprojects.in` and the old `harshadinfodev.github.io/SBS-Projects-Website/` address to it.

DNS records at the domain registrar:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (four records) |
| AAAA | `@` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` (four records) |
| CNAME | `www` | `harshadinfodev.github.io` |

Keep "Enforce HTTPS" ticked in the repository's Settings → Pages. To use a different domain, change `public/CNAME`, `SITE.url` in `site.config.ts`, `public/robots.txt`, `public/sitemap.xml` and the address in `.github/workflows/live-check.yml`.

## Checks
`tools/qa/site_check.py` opens every page at desktop, tablet and phone sizes. It checks layout, images, console errors, navigation, the homepage walk (live 3D, finish swatches, fallback images, reduced motion), the enquiry form, planner, gallery, FAQs, the 404 page and the mobile menu. It never sends an enquiry.

**On the live site:** the "Live site check" workflow runs it after each deploy in Chromium, Firefox and WebKit. To run it by hand: Actions → Live site check → Run workflow. Screenshots are attached to each run.

The same workflow runs `tools/qa/domain_check.py`: certificate, redirects (http, www and the old GitHub address), sitemap, canonical links and the 404 status.

**On a pull request:** the "Pull request check" workflow builds the site and runs `site_check.py` on that build in the same three browsers, before anything goes live.

**On your computer:**
```bash
pip install playwright pillow && python -m playwright install
npx ng build
cp dist/sbs-projects-website/browser/index.csr.html dist/sbs-projects-website/browser/404.html   # as the deploy does
npm run serve:dist                                                    # leave running, use a second terminal below
python tools/qa/site_check.py http://localhost:4300
BROWSER=webkit python tools/qa/site_check.py http://localhost:4300   # or firefox
```

What it cannot tell you:
- WebKit is the engine inside Safari, but passing in WebKit is not the same as testing Safari. Check an iPhone and a Mac by hand after larger changes.
- Test machines draw 3D in software, so they say nothing about speed on real devices.

There are no unit tests in this project.
