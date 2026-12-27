"""Checks the production domain itself: redirects, certificate, status codes and search-engine files.
Usage: python tools/qa/domain_check.py [domain]     (default sbsprojects.in; needs only Python)
"""

import http.client, re, socket, ssl, sys, time

DOMAIN = sys.argv[1] if len(sys.argv) > 1 else 'sbsprojects.in'
ROOT = f'https://{DOMAIN}'
OLD_HOST, OLD_PATH = 'harshadinfodev.github.io', '/SBS-Projects-Website'
fails = []

def ok(name, cond, detail=''):
    print(('PASS ' if cond else 'FAIL ') + name + (f' — {detail}' if detail and not cond else ''))
    if not cond:
        fails.append(name)

def get(url):
    """One request, without following redirects. Certificates are verified."""
    scheme, host, path = re.match(r'(https?)://([^/]+)(.*)', url).groups()
    kind = http.client.HTTPSConnection if scheme == 'https' else http.client.HTTPConnection
    conn = kind(host, timeout=20)
    try:
        conn.request('GET', path or '/', headers={'User-Agent': 'sbs-domain-check'})
        r = conn.getresponse()
        return r.status, r.getheader('Location') or '', r.read().decode('utf-8', 'replace')
    except (OSError, http.client.HTTPException) as e:
        return 0, '', f'{type(e).__name__}: {e}'
    finally:
        conn.close()

def lands_on(name, url, target):
    """Every step must be a permanent redirect and the last page must be `target`."""
    steps, status = [url], 0
    for _ in range(5):
        status, location, body = get(steps[-1])
        if status not in (301, 308):
            break
        steps.append(location)
    ok(name, status == 200 and steps[-1] == target and len(steps) > 1, f'{" → ".join(steps)} ({status or body})')

# certificate, for both names
for host in (DOMAIN, f'www.{DOMAIN}'):
    try:
        with socket.create_connection((host, 443), 20) as s, ssl.create_default_context().wrap_socket(s, server_hostname=host) as t:
            days = (ssl.cert_time_to_seconds(t.getpeercert()['notAfter']) - time.time()) / 86400
        ok(f'certificate valid for {host} ({days:.0f} days left)', days > 7)
    except OSError as e:
        ok(f'certificate valid for {host}', False, str(e))

# redirects
lands_on('http → https', f'http://{DOMAIN}/', f'{ROOT}/')
lands_on('http → https keeps the page', f'http://{DOMAIN}/about/', f'{ROOT}/about/')
lands_on('https www → root', f'https://www.{DOMAIN}/', f'{ROOT}/')
lands_on('http www → root', f'http://www.{DOMAIN}/', f'{ROOT}/')
lands_on('www keeps the page', f'https://www.{DOMAIN}/services/', f'{ROOT}/services/')
lands_on('old GitHub address → domain', f'https://{OLD_HOST}{OLD_PATH}/', f'{ROOT}/')
lands_on('old GitHub address keeps the page', f'https://{OLD_HOST}{OLD_PATH}/contact/', f'{ROOT}/contact/')

# search-engine files
status, _, robots = get(f'{ROOT}/robots.txt')
ok('robots.txt allows crawling and names the sitemap', status == 200 and f'Sitemap: {ROOT}/sitemap.xml' in robots and not re.search(r'^Disallow: /\s*$', robots, re.M), robots[:200])
status, _, sitemap = get(f'{ROOT}/sitemap.xml')
urls = re.findall(r'<loc>(.*?)</loc>', sitemap)
ok(f'sitemap lists only this domain ({len(urls)} pages)', status == 200 and len(urls) > 0 and all(u.startswith(f'{ROOT}/') for u in urls))

# each page in the sitemap, as a search engine sees it
for url in urls:
    status, _, html = get(url)
    def tag(pattern):
        m = re.search(pattern, html)
        return m.group(1) if m else None
    problems = []
    if status != 200: problems.append(f'status {status}')
    if tag(r'<link rel="canonical" href="([^"]*)"') != url: problems.append('canonical')
    if tag(r'<meta property="og:url" content="([^"]*)"') != url: problems.append('og:url')
    if not (tag(r'<meta property="og:image" content="([^"]*)"') or '').startswith(f'{ROOT}/'): problems.append('og:image')
    if not tag(r'<title>([^<]+)</title>') or not tag(r'<meta name="description" content="([^"]+)"'): problems.append('title or description')
    if 'noindex' in html: problems.append('noindex')
    if OLD_HOST in html: problems.append('old address')
    ok(f'SEO {url}', not problems, ', '.join(problems))

status, _, _ = get(f'{ROOT}/og-image.jpg')
ok('social preview image loads', status == 200, str(status))
status, _, _ = get(f'{ROOT}/does-not-exist')
ok('unknown address returns 404', status == 404, str(status))

print(f'\n{len(fails)} failed' if fails else '\nAll domain checks passed')
sys.exit(1 if fails else 0)
