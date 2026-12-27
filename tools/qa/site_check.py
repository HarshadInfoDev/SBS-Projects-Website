"""End-to-end check of the SBS Projects site (pages, responsiveness, interactions, images, console, performance).
Usage: python tools/qa/site_check.py <base-url>
  BROWSER=chromium|firefox|webkit   engine to use (default chromium). WebKit is Safari's engine, not Safari itself.
  CHROME_PATH=/path/to/chrome       use an installed Chrome instead of Playwright's Chromium
  QA_OUT=folder                     where screenshots go
"""

import sys, os, io, time
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4300'
OUT = os.environ.get('QA_OUT', 'qa-output')
ENGINE = os.environ.get('BROWSER', 'chromium')
os.makedirs(OUT, exist_ok=True)
PAGES = ['/', '/about/', '/services/', '/services/modular-kitchen-ahmedabad/', '/services/wardrobes-custom-furniture-ahmedabad/', '/services/office-shop-interiors-ahmedabad/', '/services/turnkey-interiors-ahmedabad/', '/services/interior-designer-gota-chandlodiya/', '/projects/', '/projects/living-room-jaali-light/', '/projects/stone-and-teak-kitchen/', '/projects/quiet-bedroom/', '/projects/home-study-workspace/', '/gallery/', '/contact/', '/ideas/', '/ideas/2bhk-3bhk-interior-design-ahmedabad/', '/ideas/modular-kitchen-design-guide/', '/ideas/interior-design-budget-guide/', '/ideas/office-interior-design-checklist/']
VIEWS = {'desktop': (1440, 900), 'tablet': (834, 1112), 'mobile': (390, 844)}
results = []

def ok(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + (f' — {detail}' if detail and not cond else ''))

def note(text):
    print('NOTE ' + text)

def patch(page, x, y, size=40):
    """Average colour of a small square of the page as drawn on screen."""
    from PIL import Image, ImageStat
    shot = page.screenshot(clip={'x': x, 'y': y, 'width': size, 'height': size})
    return ImageStat.Stat(Image.open(io.BytesIO(shot)).convert('RGB')).mean

def far(a, b):
    return sum(abs(i - j) for i, j in zip(a, b))

GO = "f => { const r = document.querySelector('.walk').getBoundingClientRect(); scrollTo(0, scrollY + r.top + f * (r.height - innerHeight)); }"

def ignorable(msg):
    return False

with sync_playwright() as p:
    if ENGINE == 'chromium':
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
    else:
        # Headless Firefox has no WebGL, so with a display (xvfb-run on servers) it opens a real window
        prefs = {'headless': not os.environ.get('DISPLAY'), 'firefox_user_prefs': {'webgl.force-enabled': True}} if ENGINE == 'firefox' else {}
        b = getattr(p, ENGINE).launch(**prefs)
    note(f'engine: {ENGINE} {b.version}')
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
                samples = samples or 'Sample projects, for preview only' in text
                texts[path] = text
            ok(f'[{vname}] {path} has one h1', page.locator('h1').count() == 1, str(page.locator('h1').count()))
            if vname == 'desktop':
                # scroll through the page so lazy images load, then audit every image
                page.evaluate('''async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }''')
                page.wait_for_timeout(2500)
                broken = page.evaluate('''async () => {
                  // images in a layout this screen does not use are never requested, so they are not checked
                  const imgs = [...document.querySelectorAll('img')].filter(i => i.getClientRects().length > 0);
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
            left = [w for w in ('[', 'Sample', 'coming soon') if w in text]
            ok(f'{path} shows no placeholders or samples', not left, str(left))
    for path, text in texts.items():
        ok(f'{path} does not mention packages', 'package' not in text.lower())

    # ---------- Functional checks ----------
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.add_init_script('window.__opened=[]; window.open=(u)=>{window.__opened.push(u); return null;}')
    page.goto(BASE + '/', wait_until='networkidle')

    # nav links
    for label, path in [('About', '/about'), ('Services', '/services'), ('Projects', '/projects'), ('Gallery', '/gallery'), ('Contact', '/contact'), ('Home', '/')]:
        clicked = time.time()
        page.locator('header nav[aria-label="Main"] a', has_text=label).click()
        try:  # leaving the homepage while its 3D view starts is slow only where 3D is drawn in software
            page.wait_for_url(lambda u: u.rstrip('/').endswith(path.rstrip('/')), timeout=30000)
        except Exception:
            pass
        if time.time() - clicked > 5:
            note(f'nav to {label} took {time.time() - clicked:.1f} s')
        ok(f'nav → {label}', page.url.rstrip('/').endswith(path.rstrip('/')) , page.url)


    # homepage walk: each room's text appears in turn, controls work, and the plan ends it
    page.goto(BASE + '/?3d=off', wait_until='networkidle')
    ok('walk: headline shows first', page.locator('.intro').is_visible() and page.locator('.intro__title').inner_text().startswith('Interiors planned'))
    for f, title in ((0.2, 'The living room'), (0.4, 'The kitchen'), (0.6, 'The bedroom'), (0.78, 'The study')):
        page.evaluate(GO, f); page.wait_for_timeout(1500)
        ok(f'walk: {title}', page.locator('.room.is-on .room__title').inner_text() == title)
    page.locator('.block__nav button', has_text='Kitchen').click(); page.wait_for_timeout(3000)
    ok('walk: room buttons jump', page.locator('.room.is-on .room__title').inner_text() == 'The kitchen')
    page.evaluate(GO, 1); page.wait_for_timeout(1500)
    ok('walk: ends on the plan', page.locator('.plan h2').is_visible() and not page.locator('.block').is_visible())

    ok('walk: fallback images load', page.evaluate("async () => { const i = [...document.querySelectorAll('.still')]; await Promise.all(i.map(x => x.decode().catch(() => 0))); return i.length === 6 && i.every(x => x.naturalWidth > 0); }"))

    # the live 3D view: draws, follows the scroll, and the finish swatches change what is on screen
    for size, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
        live = b.new_context(viewport={'width': w, 'height': h}).new_page()
        live_errors = []
        live.on('pageerror', lambda e: live_errors.append(str(e)))
        live.goto(BASE + '/?3d=on', wait_until='load')
        try:
            live.wait_for_selector('.walk--live, .walk--stills', timeout=90000, state='attached')
        except Exception:
            pass
        if not live.locator('.walk--live').count():
            gl = live.evaluate("!!document.createElement('canvas').getContext('webgl2')")
            if gl:
                ok(f'live 3D [{size}] starts', False, 'WebGL 2 works here but the 3D view did not start')
            else:
                note(f'live 3D [{size}] not tested: this browser build has no WebGL 2; the image version was shown instead')
                ok(f'live 3D [{size}] falls back to images without WebGL', live.locator('.walk--stills').count() == 1)
            live.close()
            continue
        ok(f'live 3D [{size}] starts', True)
        settle = 14000  # software rendering on test machines is slow
        for f, name in ((0, 'start'), (0.2, 'living'), (0.4, 'kitchen'), (0.6, 'bedroom'), (0.78, 'study'), (1, 'plan')):
            live.evaluate(GO, f); live.wait_for_timeout(settle if f else 1500)
            live.screenshot(path=f'{OUT}/live3d-{size}-{name}.png')
            if name in ('living', 'kitchen'):
                x, y = {('desktop', 'living'): (1060, 600), ('desktop', 'kitchen'): (190, 200), ('mobile', 'living'): (330, 380), ('mobile', 'kitchen'): (330, 380)}[size, name]
                if (size, name) == ('mobile', 'kitchen'):
                    continue  # the cabinets are out of frame on a phone
                before = patch(live, x, y)
                live.locator('.room.is-on .finish__btn').last.click(); live.wait_for_timeout(settle)
                after = patch(live, x, y)
                ok(f'live 3D [{size}] {name} swatch changes the room', far(before, after) > 25, f'{[round(v) for v in before]} → {[round(v) for v in after]}')
                live.screenshot(path=f'{OUT}/live3d-{size}-{name}-finish.png')
        ok(f'live 3D [{size}] still running at the end', live.locator('.walk--live').count() == 1)
        ok(f'live 3D [{size}] no page errors', not live_errors, '; '.join(live_errors[:3]))
        live.close()

    # reduced motion: the rooms are an ordinary page, all readable without pinned scrolling
    calm = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce').new_page()
    calm.goto(BASE + '/', wait_until='networkidle')
    ok('reduced motion: rooms laid out as a page', calm.locator('.room').count() == 4 and all(calm.locator('.room__title').nth(i).is_visible() for i in range(4)))
    ok('reduced motion: no 3D files requested', calm.evaluate("performance.getEntriesByType('resource').every(r => !r.name.includes('/scene/'))"))
    calm.close()

    # drawing / finished room slider on the homepage
    if page.locator('.ba__range').count():
        page.locator('.ba__range').first.fill('20'); page.wait_for_timeout(100)
        ok('before/after slider moves', '20%' in (page.locator('.ba').first.get_attribute('style') or ''))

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
        completed = page.locator('.wall').first.locator('app-project-card')
        for label, n in [('Residential', 3), ('Commercial', 2), ('Kitchen', 2), ('Bedroom', 2), ('All', 9)]:
            page.locator('.filters__btn', has_text=label).click(); page.wait_for_timeout(150)
            ok(f'projects filter {label} = {n}', completed.count() == n, str(completed.count()))
        page.goto(BASE + '/projects?category=commercial', wait_until='networkidle')
        ok('projects ?category=commercial preselects', completed.count() == 2)

    # design concepts
    page.goto(BASE + '/projects/', wait_until='networkidle')
    ok('projects lists 4 design concepts', page.locator('.concepts app-project-card').count() == 4)
    ok('projects says concepts are not finished projects', 'not finished projects' in page.locator('main').inner_text())
    page.locator('.concepts app-project-card a').first.click(); page.wait_for_timeout(900)
    ok('concept opens from its plate', '/projects/living-room-jaali-light' in page.url and page.evaluate('scrollY') < 5, page.url)
    ok('concept shows materials', page.locator('.materials li').count() >= 3)
    page.locator('.next app-project-card a').click(); page.wait_for_timeout(900)
    ok('next concept opens', '/projects/stone-and-teak-kitchen' in page.url and 'Stone and teak' in page.locator('h1').inner_text(), page.url)
    ok('next concept updates title and canonical', 'Stone and teak' in page.title() and 'stone-and-teak-kitchen' in page.locator('link[rel=canonical]').get_attribute('href'))
    page.locator('main a', has_text='Enquire about this').click(); page.wait_for_timeout(700)
    ok('concept enquiry is prefilled', page.input_value('#contact-type') == 'Modular kitchen' and 'Stone and teak' in page.input_value('#contact-msg'), page.url)

    # budget planner (Contact page)
    page.goto(BASE + '/contact/#planner', wait_until='networkidle')
    if page.locator('app-estimator').count():
        page.locator('.est__chip', has_text='2 BHK').click()
        v1 = page.locator('.est__value').inner_text()
        page.locator('.est__chip', has_text='Bespoke').click()
        v2 = page.locator('.est__value').inner_text()
        ok('planner updates range', v1 != v2 and '₹' in v2, f'{v1} → {v2}')
        href = page.locator('.est__result a').get_attribute('href')
        ok('planner WhatsApp link prefilled', href.startswith('https://wa.me/919725116224?text=') and '2%20BHK' in href, href[:80])

    # the removed Packages page redirects to Contact
    page.goto(BASE + '/packages/', wait_until='load'); page.wait_for_timeout(1500)
    ok('old /packages/ address goes to contact', page.url.rstrip('/').endswith('/contact'), page.url)

    # gallery
    page.goto(BASE + '/gallery/', wait_until='networkidle')
    page.locator('.filters__btn', has_text='Kitchen').click(); page.wait_for_timeout(150)
    ok('gallery filter kitchen = 4', page.locator('.tile').count() == 4, str(page.locator('.tile').count()))
    page.locator('.filters__btn', has_text='All').click(); page.wait_for_timeout(150)
    page.locator('.tile').nth(0).click(); page.wait_for_timeout(200)
    ok('gallery lightbox opens', page.locator('.lb').count() == 1)
    first = page.locator('.lb__title').inner_text()
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(150)
    ok('lightbox → next photo', page.locator('.lb__title').inner_text() != first)
    page.get_by_label('Close viewer').click(); page.wait_for_timeout(150)
    ok('lightbox close button', page.locator('.lb').count() == 0)

    # services FAQ
    page.goto(BASE + '/services/', wait_until='networkidle')
    btns = page.locator('.acc__btn')
    btns.nth(2).click(); page.wait_for_timeout(200)
    ok('FAQ opens item 3', btns.nth(2).get_attribute('aria-expanded') == 'true' and btns.nth(0).get_attribute('aria-expanded') == 'false')

    # a service in detail
    page.goto(BASE + '/services/', wait_until='networkidle')
    page.locator('.faq__side a', has_text='Modular kitchens').click(); page.wait_for_timeout(700)
    ok('service page opens from Services', '/services/modular-kitchen-ahmedabad' in page.url and 'Modular kitchens' in page.locator('h1').inner_text(), page.url)
    page.locator('.more__list a', has_text='Wardrobes').click(); page.wait_for_timeout(700)
    ok('next service updates page and title', 'Wardrobes' in page.locator('h1').inner_text() and 'Wardrobes' in page.title(), page.title())
    page.locator('.article__side a', has_text='Send an enquiry').click(); page.wait_for_timeout(700)
    ok('service page enquiry presets type', page.input_value('#contact-type') == 'Furniture', page.url)

    # services enquire → contact type preset
    page.goto(BASE + '/services/', wait_until='networkidle')
    page.locator('#furniture a', has_text='Enquire now').click(); page.wait_for_timeout(400)
    ok('service enquire presets type', page.input_value('#contact-type') == 'Furniture', page.input_value('#contact-type'))

    # contact map loads on demand
    page.locator('.map__load').first.click(); page.wait_for_timeout(200)
    ok('map iframe loads on click', page.locator('app-map-embed iframe').count() == 1)

    # guides
    page.goto(BASE + '/ideas/', wait_until='networkidle')
    ok('ideas lists 4 guides', page.locator('.guides > li').count() == 4)
    page.locator('.guides a').first.click(); page.wait_for_timeout(500)
    ok('guide opens from list', '/ideas/2bhk-3bhk-interior-design-ahmedabad/' in page.url, page.url)
    ok('guide has share links', page.locator('app-share-links a').count() == 3)
    ok('guide has next-step links', page.locator('.article__next a').count() >= 2)
    page.locator('.more__list a').first.click(); page.wait_for_timeout(500)
    ok('more guides navigates', '/ideas/' in page.url and '2bhk' not in page.url, page.url)
    ok('next guide updates title and canonical', '2BHK' not in page.title() and '2bhk' not in page.locator('link[rel=canonical]').get_attribute('href'), page.title())
    ok('internal links end with /', page.evaluate("[...document.querySelectorAll('a[href^=\"/\"]')].every(a => a.getAttribute('href').endsWith('/') || a.getAttribute('href').includes('#') || a.getAttribute('href').includes('?'))"))

    # 404
    page.goto(BASE + '/does-not-exist', wait_until='networkidle')
    ok('404 page helps the visitor on', 'no room at this address' in page.locator('h1').inner_text())
    ctx.close()

    # mobile menu
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    page.goto(BASE + '/', wait_until='networkidle')
    ok('mobile: desktop nav hidden', not page.locator('header nav[aria-label="Main"]').is_visible())
    page.get_by_label('Open menu').click(); page.wait_for_timeout(300)
    ok('mobile menu opens', page.locator('#mobile-menu').is_visible())
    ok('mobile menu locks the page behind it', page.evaluate("getComputedStyle(document.body).overflowY") == 'hidden')
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    ok('mobile menu closes on Esc and returns focus', page.locator('#mobile-menu').count() == 0 and page.evaluate("document.activeElement.className") == 'header__toggle')
    page.get_by_label('Open menu').click(); page.wait_for_timeout(300)
    clicked = time.time()
    page.locator('#mobile-menu a', has_text='Services').click()
    try:  # test machines draw the homepage's 3D view in software, which can hold a page change up for a few seconds
        page.wait_for_function("location.pathname.replace(/\\/$/, '').endsWith('/services') && !document.querySelector('#mobile-menu') && document.body.style.overflow === ''", timeout=20000)
        arrived = True
    except Exception:
        arrived = False
    ok('mobile menu navigates + closes', arrived, f"url={page.url} menu={page.locator('#mobile-menu').count()} overflow={page.evaluate('document.body.style.overflow')!r}")
    note(f'mobile menu to Services took {time.time() - clicked:.1f} s')
    ok('mobile menu opens the right page', 'Interior design services' in page.locator('h1').inner_text(), page.locator('h1').inner_text())
    ok('mobile quick-contact bar visible', page.locator('.mobile-bar').is_visible())
    ok('desktop WhatsApp float hidden on mobile', not page.locator('.wa-float').is_visible())
    ctx.close()
    b.close()

fails = [r for r in results if not r[1]]
print(f'\n{len(results) - len(fails)}/{len(results)} checks passed')
for f in fails:
    print('FAILED:', f[0], f[2])

sys.exit(1 if fails else 0)
