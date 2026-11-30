#!/usr/bin/env python3
"""Smoke test: serves the site root over http, opens every view in headless Chromium and reports JS errors / failed requests.
Usage: python3 tools/test_ui.py [screenshot_dir]   (needs: pip install playwright && playwright install chromium)"""
import os, sys, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
shots = sys.argv[1] if len(sys.argv) > 1 else None
if shots: os.makedirs(shots, exist_ok=True)
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
handler.log_message = lambda *a, **k: None
srv = socketserver.TCPServer(('127.0.0.1', 0), handler); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{port}/'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1500, 'height': 950})
    ctx.add_init_script("try{sessionStorage.setItem('protocols-internal-auth-1.1','1')}catch(e){}")
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(('pageerror', pg.url, str(e)[:200])))
    pg.on('console', lambda m: errs.append(('console', pg.url, m.text[:200])) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: errs.append(('requestfailed', r.url[-80:])))
    pg.on('response', lambda r: errs.append(('http%d' % r.status, r.url[-80:])) if r.status >= 400 else None)
    pg.goto(base); pg.wait_for_timeout(700)
    u = pg.evaluate("window.DATA.U.findIndex(u=>u.w==='B2'&&u.type==='protocol')+3")
    views = ['home', 'read?b=B2&u=%d' % u, 'flow', 'protocol?b=B2&u=%d' % u, 'words?a=B2&b=B3&s=%d' % u, 'words?s=intro&x=SHI1&y=SHI2',
             'variants?a=B2&b=B3', 'variants?a=B2&b=SH', 'search?q=%D0%B2%D0%BB%D0%B0%D1%81%D1%82*', 'map', 'notes', 'review', 'docs']
    for v in views:
        pg.goto(base + '#/' + v); pg.reload(); pg.wait_for_timeout(500)
        n = pg.evaluate("document.querySelectorAll('#main *').length")
        if shots: pg.screenshot(path=os.path.join(shots, v.split('?')[0] + ('_' + v.split('=')[1][:2] if v.startswith(('variants', 'words')) else '') + '.png'))
        print('%-34s dom %d' % (v[:34], n))
    pg.goto(base + 'legacy/index.html'); pg.wait_for_timeout(1500)
    print('legacy page loaded:', pg.title()[:50], '| back link:', pg.locator('#backToNew').count())
    b.close()
print('ERRORS:', errs[:10])
