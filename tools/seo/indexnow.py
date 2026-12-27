"""Tell IndexNow search engines (Bing, Yandex and others; not Google) about every page in the sitemap.

The key is public by design: it is served at https://sbsprojects.in/<key>.txt to prove site ownership.
"""
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HOST = 'sbsprojects.in'
PUBLIC = Path(__file__).resolve().parents[2] / 'public'

keys = [p.stem for p in PUBLIC.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', p.stem)]
if len(keys) != 1:
    sys.exit(f'Expected exactly one IndexNow key file in public/, found {len(keys)}')
key = keys[0]
urls = re.findall(r'<loc>\s*(.*?)\s*</loc>', (PUBLIC / 'sitemap.xml').read_text())
if not urls or any(not u.startswith(f'https://{HOST}/') for u in urls):
    sys.exit('Sitemap is empty or has URLs from another host')


def key_is_live() -> bool:
    try:
        req = urllib.request.Request(f'https://{HOST}/{key}.txt', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read().decode().strip() == key
    except (urllib.error.URLError, TimeoutError):
        return False


for _ in range(40):  # GitHub Pages can take about 10 minutes to serve a new file
    if key_is_live():
        break
    time.sleep(20)
else:
    sys.exit('Key file is not live; nothing was submitted')

body = json.dumps({'host': HOST, 'key': key, 'urlList': urls}).encode()
failed = False
for engine in ('api.indexnow.org', 'www.bing.com'):
    req = urllib.request.Request(
        f'https://{engine}/indexnow', data=body, method='POST',
        headers={'Content-Type': 'application/json; charset=utf-8'},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f'{engine}: HTTP {r.status}, {len(urls)} URLs')
            failed |= r.status not in (200, 202)
    except urllib.error.HTTPError as e:
        print(f'{engine}: HTTP {e.code} {e.read()[:300]!r}')
        failed = True
sys.exit(1 if failed else 0)
