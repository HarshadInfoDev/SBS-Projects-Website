"""End-to-end check of the SBS Projects site (pages, responsiveness, interactions, images, console, performance).
Usage: python tools/qa/site_check.py <base-url>
"""

import sys, os
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4300'
OUT = os.environ.get('QA_OUT', 'qa-output')
os.makedirs(OUT, exist_ok=True)
PAGES = ['/', '/about/', '/services/', '/projects/', '/packages/', '/gallery/', '/contact/', '/ideas/', '/ideas/2bhk-3bhk-interior-design-ahmedabad/', '/ideas/modular-kitchen-design-guide/', '/ideas/interior-design-budget-guide/', '/ideas/office-interior-design-checklist/']
VIEWS = {'desktop': (1440, 900), 'tablet': (834, 1112), 'mobile': (390, 844)}
results = []

def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (f' — {detail}' if detail and not cond else ''))

def ignorable(msg):
    return False

with sync_playwright() as p:
    b = p.chromium.launch()
    samples = False  # True when SITE.showSampleContent is on
    texts = {}
    for vname, (w, h) in VIEWS.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
        page = ctx.new_page()
        errors = []
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and not ignorable(m.text) else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        img_issues = []
        page.on('response', lambda r: img_issues.append(f'{r.status} {r.url[:110]}') if 'images.unsplash.com' in r.url and r.status >= 400 else None)
        page.on('requestfailed', lambda r: img_issues.append(f'FAILED({r.failure}) {r.url[:110]}') if 'images.unsplash.com' in r.url else None)
        for path in PAGES:
            page.goto(BASE + path, wait_until='networkidle')
            page.wait_for_timeout(400)
            # horizontal overflow check
            sw = page.evaluate('document.documentElement.scrollWidth')
            ok(f'[{vname}] {path} no horizontal scroll', sw <= w + 1, f'scrollWidth={sw}')
            if vname == 'mobile':
                text = page.evaluate("() => { const c = document.body.cloneNode(true); c.querySelectorAll('script, style').forEach((e) => e.remove()); return c.textContent; }")
                samples = samples or 'Sample project cards' in text
                texts[path] = text
            ok(f'[{vname}] {path} has one h1', page.locator('h1').count() == 1, str(page.locator('h1').count()))
            if vname == 'desktop':
                # scroll through the page so lazy images load, then audit every image
                page.evaluate('''async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }''')
                page.wait_for_timeout(2500)
                broken = page.evaluate('''async () => {
                  const imgs = [...document.querySelectorAll('img')];
                  for (const i of imgs) {            // view each photo like a visitor would
                    if (i.naturalWidth > 0) continue;
                    i.scrollIntoView({ block: 'center' });
                    await new Promise(r => setTimeout(r, 400));
                    try { await Promise.race([i.decode(), new Promise((_, rej) => setTimeout(rej, 6000))]); } catch (e) {}
                  }
                  window.scrollTo(0, 0);
                  return imgs.filter(i => i.naturalWidth === 0).map(i => i.currentSrc || i.src);
                }''')
                fallbacks = page.locator('app-picture .placeholder').count()
                total = page.locator('app-picture').count()
                ok(f'[images] {path} all photos load ({total - fallbacks - len(broken)}/{total})', not broken and fallbacks == 0, f'fallback placeholders={fallbacks} broken={broken[:5]}')
                if img_issues:
                    print('   image network issues:', img_issues[:12])
                img_issues.clear()
                if fallbacks:
                    labels = page.evaluate('''() => [...document.querySelectorAll('app-picture .placeholder')].map(p => p.innerText.trim())''')
                    print('   placeholders shown for:', labels)
                perf = page.evaluate('''() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), kb: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || 0), n.transferSize || 0) / 1024) }; }''')
                print(f'   perf {path}: TTFB {perf["ttfb"]}ms · DOMContentLoaded {perf["dcl"]}ms · load {perf["load"]}ms · transferred {perf["kb"]} KB')
            # force reveal so screenshots show everything
            page.evaluate("document.querySelectorAll('.reveal-pending').forEach(e=>{e.classList.remove('reveal-pending')})")
            name = (path.strip('/').replace('/', '-') or 'home')
            page.screenshot(path=f'{OUT}/{vname}-{name}.png', full_page=True)
        ok(f'[{vname}] no console errors', not errors, '; '.join(errors[:5]))
        ctx.close()

    if not samples:
        for path, text in texts.items():
            left = [w for w in ('[', 'Sample', 'coming soon', 'Most chosen') if w in text]
            ok(f'{path} shows no placeholders or samples', not left, str(left))

    # ---------- Functional checks ----------
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.add_init_script('window.__opened=[]; window.open=(u)=>{window.__opened.push(u); return null;}')
    page.goto(BASE + '/', wait_until='networkidle')

    # nav links
    for label, path in [('About', '/about'), ('Services', '/services'), ('Projects', '/projects'), ('Packages', '/packages'), ('Gallery', '/gallery'), ('Contact', '/contact'), ('Home', '/')]:
        page.locator('header nav[aria-label="Main"] a', has_text=label).click()
        try:
            page.wait_for_url(lambda u: u.rstrip('/').endswith(path.rstrip('/')), timeout=8000)
        except Exception:
            pass
        ok(f'nav → {label}', page.url.rstrip('/').endswith(path.rstrip('/')) , page.url)


    # hero dots
    page.locator('.hero__dot').nth(2).click(); page.wait_for_timeout(300)
    ok('hero slide 3 via dot', 'One team' in page.locator('.hero__title').inner_text())

    # before/after
    rng = page.locator('.ba__range')
    rng.fill('20'); page.wait_for_timeout(100)
    ok('before/after slider moves', '20%' in (page.locator('.ba').get_attribute('style') or ''))

    # estimator
    page.locator('.est__chip', has_text='2 BHK').click()
    v1 = page.locator('.est__value').inner_text()
    page.locator('.est__chip', has_text='Turnkey Luxe').click()
    v2 = page.locator('.est__value').inner_text()
    ok('estimator updates range', v1 != v2 and '₹' in v2, f'{v1} → {v2}')
    href = page.locator('.est__result a').get_attribute('href')
    ok('estimator WhatsApp link prefilled', href.startswith('https://wa.me/919725116224?text=') and '2%20BHK' in href, href[:80])

    if samples:
        # testimonials
        t1 = page.locator('.t__quote').inner_text()
        page.get_by_label('Next testimonial').click(); page.wait_for_timeout(100)
        ok('testimonial next', page.locator('.t__quote').inner_text() != t1)

        # featured lightbox
        page.locator('.featured app-project-card').first.click(); page.wait_for_timeout(200)
        ok('featured lightbox opens', page.locator('.lb').count() == 1)
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        ok('lightbox closes on Esc', page.locator('.lb').count() == 0)

    # form validation (home)
    page.locator('#home-form button[type=submit]').click(); page.wait_for_timeout(200)
    ok('form shows errors when empty', page.locator('#home-form .field__err').count() >= 2)
    page.fill('#home-name', 'Test Visitor'); page.fill('#home-phone', '12345')
    page.locator('#home-form button[type=submit]').click(); page.wait_for_timeout(200)
    ok('form rejects bad phone', page.locator('#home-phone-err').count() == 1)
    page.fill('#home-phone', '98765 43210'); page.fill('#home-email', 'bad@')
    page.locator('#home-form button[type=submit]').click(); page.wait_for_timeout(200)
    ok('form rejects bad email', page.locator('#home-email-err').count() == 1)
    page.fill('#home-email', 'test@example.com'); page.fill('#home-msg', '3BHK in Bopal')
    page.locator('#home-form button[type=submit]').click(); page.wait_for_timeout(300)
    opened = page.evaluate('window.__opened')
    ok('valid form opens WhatsApp with details', len(opened) == 1 and 'Test%20Visitor' in opened[0] and '3BHK' in opened[0], str(opened)[:120])
    ok('WhatsApp-mode message asks visitor to tap Send', page.locator('.form__msg--info').count() == 1 and 'Send' in page.locator('.form__msg--info').inner_text())

    # tel / mailto
    ok('tel links present', page.locator('a[href="tel:+919725116224"]').count() > 0 and page.locator('a[href="tel:+917048122013"]').count() > 0)
    ok('mailto link present', page.locator('a[href="mailto:contactsbsprojects@gmail.com"]').count() > 0)

    # projects filters
    page.goto(BASE + '/projects/', wait_until='networkidle')
    if samples:
        ok('projects all = 9', page.locator('app-project-card').count() == 9)
        for label, n in [('Residential', 3), ('Commercial', 2), ('Kitchen', 2), ('Bedroom', 2), ('All', 9)]:
            page.locator('.filters__btn', has_text=label).click(); page.wait_for_timeout(150)
            ok(f'projects filter {label} = {n}', page.locator('app-project-card').count() == n, str(page.locator('app-project-card').count()))
        page.goto(BASE + '/projects?category=commercial', wait_until='networkidle')
        ok('projects ?category=commercial preselects', page.locator('app-project-card').count() == 2)

    # gallery
    page.goto(BASE + '/gallery/', wait_until='networkidle')
    page.locator('.filters__btn', has_text='Kitchen').click(); page.wait_for_timeout(150)
    ok('gallery filter kitchen = 2', page.locator('.tile').count() == 2)
    page.locator('.filters__btn', has_text='All').click(); page.wait_for_timeout(150)
    page.locator('.tile__btn').nth(0).click(); page.wait_for_timeout(200)
    ok('gallery lightbox opens', page.locator('.lb').count() == 1)
    first = page.locator('.lb__title').inner_text()
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(150)
    ok('lightbox → next photo', page.locator('.lb__title').inner_text() != first)
    page.get_by_label('Close viewer').click(); page.wait_for_timeout(150)
    ok('lightbox close button', page.locator('.lb').count() == 0)

    # packages FAQ + table
    page.goto(BASE + '/packages/', wait_until='networkidle')
    if samples:
        ok('comparison table rows', page.locator('table tbody tr').count() == 10)
    btns = page.locator('.acc__btn')
    btns.nth(2).click(); page.wait_for_timeout(200)
    ok('FAQ opens item 3', btns.nth(2).get_attribute('aria-expanded') == 'true' and btns.nth(0).get_attribute('aria-expanded') == 'false')
    if samples:
        page.locator('app-package-card a', has_text='Enquire').nth(1).click(); page.wait_for_timeout(400)
        ok('package enquire → contact prefilled', 'package=Signature' in page.url and 'Signature' in page.input_value('#contact-msg'), page.url)

    # services enquire → contact type preset
    page.goto(BASE + '/services/', wait_until='networkidle')
    page.locator('#furniture a', has_text='Enquire now').click(); page.wait_for_timeout(400)
    ok('service enquire presets type', page.input_value('#contact-type') == 'Furniture', page.input_value('#contact-type'))

    # contact map loads on demand
    page.locator('.map__load').first.click(); page.wait_for_timeout(200)
    ok('map iframe loads on click', page.locator('app-map-embed iframe').count() == 1)

    # guides
    page.goto(BASE + '/ideas/', wait_until='networkidle')
    ok('ideas lists 4 guides', page.locator('.grid > li').count() == 4)
    page.locator('.grid a').first.click(); page.wait_for_timeout(500)
    ok('guide opens from list', '/ideas/2bhk-3bhk-interior-design-ahmedabad/' in page.url, page.url)
    ok('guide has share links', page.locator('app-share-links a').count() == 3)
    ok('guide has next-step links', page.locator('.article__next a').count() >= 2)
    page.locator('.more__list a').first.click(); page.wait_for_timeout(500)
    ok('more guides navigates', '/ideas/' in page.url and '2bhk' not in page.url, page.url)
    ok('internal links end with /', page.evaluate("[...document.querySelectorAll('a[href^=\"/\"]')].every(a => a.getAttribute('href').endsWith('/') || a.getAttribute('href').includes('#') || a.getAttribute('href').includes('?'))"))

    # 404
    page.goto(BASE + '/does-not-exist', wait_until='networkidle')
    ctx.close()

    # mobile menu
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    page.goto(BASE + '/', wait_until='networkidle')
    ok('mobile: desktop nav hidden', not page.locator('header nav[aria-label="Main"]').is_visible())
    page.get_by_label('Open menu').click(); page.wait_for_timeout(300)
    ok('mobile menu opens', page.locator('#mobile-menu').is_visible())
    page.locator('#mobile-menu a', has_text='Packages').click(); page.wait_for_timeout(400)
    ok('mobile menu navigates + closes', page.url.rstrip('/').endswith('/packages') and page.locator('#mobile-menu').count() == 0)
    ok('mobile quick-contact bar visible', page.locator('.mobile-bar').is_visible())
    ok('desktop WhatsApp float hidden on mobile', not page.locator('.wa-float').is_visible())
    ctx.close()
    b.close()

fails = [r for r in results if not r[1]]
print(f'\n{len(results) - len(fails)}/{len(results)} checks passed')
for f in fails:
    print('FAILED:', f[0], f[2])

sys.exit(1 if fails else 0)
