"""Bounded reader-access journey against an already running local reader.

Requires Python Playwright and an installed Chromium. No persistent browser
profile is used. --live performs one real approved online-source request;
controlled response tests below are labelled synthetic and never reach MCP.
"""
import argparse
import json
import os
from pathlib import Path
import re
import time
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', required=True)
parser.add_argument('--evidence-dir', required=True)
parser.add_argument('--live', action='store_true')
args = parser.parse_args()
base = args.url.rstrip('/')
url = urlsplit(base)
if url.scheme != 'http' or url.hostname not in ('localhost', '127.0.0.1') or url.username or url.password or url.path or url.query or url.fragment:
    parser.error('Use an explicit loopback HTTP origin, never a public or production site.')
out = Path(args.evidence_dir)
out.mkdir(parents=True, exist_ok=True)
checks = []
started = time.monotonic()
ATI = 'Read source · Thanissaro Bhikkhu · Access to Insight · M i 55'


def record(name, **details):
    checks.append({'check': name, 'passed': True, **details})
    (out/'ACCESS_JOURNEY_PROGRESS.json').write_text(json.dumps(checks, ensure_ascii=False, indent=2)+'\n')


def overflow(page):
    return page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')


def open_read(page, uid='mn10'):
    page.goto(base + '/#read?uid=' + uid, wait_until='domcontentloaded')
    page.locator('.segment .passage').first.wait_for(timeout=20000)


def sources(page):
    summary = page.locator('.study-actions > summary')
    if not page.locator('.study-actions').evaluate('(e) => e.open'):
        summary.focus(); summary.press('Enter')
    button = page.get_by_role('button', name='English sources', exact=True)
    button.focus(); button.press('Enter')
    page.locator('.translation-choice').first.wait_for()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('PALI_BROWSER', '/usr/bin/chromium'), headless=True,
                               args=['--no-sandbox', '--disable-dev-shm-usage'])
    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    # Capture this test's copy action without touching a shared system clipboard.
    context.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => {window.__copiedReadingLink = text;}}});")
    page = context.new_page()
    errors = []
    calls = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: calls.append(request.post_data_json['params']['name'])
            if request.url.endswith('/mcp') and request.post_data and request.post_data_json.get('params', {}).get('name') else None)
    page.goto(base + '/', wait_until='networkidle')
    nav = page.get_by_role('navigation', name='Library sections', exact=True)
    assert nav.get_by_role('link').count() == 3
    assert nav.get_by_role('link', name='Canon', exact=True).get_attribute('aria-current') == 'page'
    page.screenshot(path=str(out/'PHONE_HOME_AFTER.png'))
    for label in ('Commentary', 'Later works', 'Canon'):
        item = page.get_by_role('navigation', name='Library sections').get_by_role('link', name=label, exact=True)
        item.focus(); item.press('Enter')
        item = page.get_by_role('navigation', name='Library sections').get_by_role('link', name=label, exact=True)
        page.wait_for_function("name => [...document.querySelectorAll('.library-sections a')].some(a => a.textContent === name && a.getAttribute('aria-current') === 'page')", arg=label)
        if label != 'Canon':
            assert 'not canon' in page.locator('.reading-access').inner_text()
            assert page.locator('.reading-access .source-access').inner_text() == 'Included'
    record('keyboard navigation separates Canon, commentary and later works')

    finder = page.locator('#find-panel > summary'); finder.focus(); finder.press('Enter')
    page.locator('#reference').fill('MN 10'); page.locator('#reference').press('Enter')
    read = page.get_by_role('link', name='Read Pāli', exact=True); read.wait_for(); read.focus(); read.press('Enter')
    page.locator('.segment .passage').first.wait_for()
    assert page.locator('.reading-access .source-kind').inner_text() == 'Canon'
    assert page.locator('.reading-access .source-access').inner_text() == 'Included'
    assert not overflow(page)
    page.screenshot(path=str(out/'PHONE_READER_AFTER.png'))
    sources(page)
    assert page.evaluate('document.activeElement.id') == 'study'
    assert page.locator('#study > .reading-access .source-access').inner_text() == 'Loads online'
    first_action = page.locator('.translation-choice button').first.bounding_box()
    assert first_action and first_action['y'] >= 0 and first_action['y'] + first_action['height'] <= 844
    assert not page.locator('.comparison-selection').evaluate('(e) => e.open')
    assert calls.count('get_translation') == 0
    assert not overflow(page)
    page.screenshot(path=str(out/'PHONE_CHOICES_AFTER.png'))
    record('phone source choice is labelled, focused and readable in first viewport',
           first_read_button_bottom=round(first_action['y'] + first_action['height'], 2),
           English_fetches_before_explicit_read=0)
    boxes = page.locator('.comparison-checkbox input')
    boxes.nth(0).check(); boxes.nth(1).check()
    assert page.locator('.comparison-selection').evaluate('(e) => e.open')
    assert not page.get_by_role('button', name='Compare selected sources', exact=True).is_disabled()
    assert calls.count('get_translation') == 0
    record('optional comparison preserves exact choices without eager English retrieval')

    if args.live:
        original = page.locator('.segment .passage').first.inner_text()
        page.get_by_role('button', name=ATI, exact=True).click()
        page.wait_for_function("() => document.querySelector('#study .translation') || [...document.querySelectorAll('#study h3')].some(h => h.textContent === 'English source unavailable')", timeout=50000)
        actual_live = page.locator('#study .translation').count() > 0
        if not actual_live:
            assert page.locator('#study > .source-access').inner_text() == 'Loads online'
            assert 'Thanissaro Bhikkhu' in page.locator('#study').inner_text()
            assert page.get_by_role('button', name='Retry selected source', exact=True).is_visible()
        assert page.locator('.segment .passage').first.inner_text() == original
        record('real online-source outcome remains explicit and Pāli is retained',
               live_source_loaded=actual_live, provider_error=None if actual_live else page.locator('#study .notice').inner_text())

    open_read(page)
    part = page.locator('.segment').first
    exact = part.locator('a[aria-label^="Open exact passage "]').first
    href = exact.get_attribute('href')
    ref = exact.inner_text()
    wording = part.locator('.passage').inner_text()
    assert 'source=2d134ff9ef60f70a1eb03c9370580228811a3070' in href and 'ref=' in href and 'offset=' in href
    save = part.get_by_role('button', name='Save passage ' + ref, exact=True)
    save.focus(); save.press('Enter'); assert save.get_attribute('aria-pressed') == 'true'
    # Reopen a genuinely saved exact locator in a new tab, not a generated replacement.
    saved_link = page.get_by_role('link', name='Saved', exact=True); saved_link.focus(); saved_link.press('Enter')
    result = page.locator('[aria-label="Saved passage results"] a').first
    result.wait_for(); assert result.get_attribute('href') == href
    page.close(); page = context.new_page()
    page.goto(base + '/#saved', wait_until='networkidle')
    result = page.locator('[aria-label="Saved passage results"] a').first
    assert result.get_attribute('href') == href
    result.focus(); result.press('Enter')
    page.locator('.segment .passage').first.wait_for()
    assert page.locator('.segment .passage').first.inner_text() == wording
    assert page.locator('.segment a[aria-label^="Open exact passage "]').first.get_attribute('href') == href
    record('save and fresh-tab reopen retain exact reference, offset, revision and wording', saved_href=href)
    panel = page.locator('.study-actions')
    if not panel.evaluate('(e) => e.open'):panel.locator('summary').press('Enter')
    copy = page.get_by_role('button', name='Copy reading link', exact=True); copy.focus(); copy.press('Enter')
    page.wait_for_function('() => typeof window.__copiedReadingLink === "string"')
    copied = page.evaluate('window.__copiedReadingLink')
    assert urlsplit(copied).fragment == href[1:]
    record('copy action emits the exact pinned reading link', clipboard='test-local write capture, not physical OS clipboard acceptance')
    saved_before = page.evaluate("() => Object.values(localStorage).map(v => {try {return JSON.parse(v).saved;} catch {return null;}}).find(Array.isArray)")
    stale = re.sub(r'([?&]source=)[^&]+', r'\g<1>outdated-source', href)
    page.goto(base + '/' + stale, wait_until='domcontentloaded')
    page.get_by_role('heading', name='No passage was substituted.', exact=True).wait_for()
    assert page.locator('.segment .passage').count() == 0
    assert page.evaluate("() => Object.values(localStorage).map(v => {try {return JSON.parse(v).saved;} catch {return null;}}).find(Array.isArray)") == saved_before
    record('stale source revision refuses before wording; saved records remain unchanged')
    page.goto(base + '/' + href, wait_until='domcontentloaded')
    page.locator('.segment .passage').first.wait_for()
    panel = page.locator('.study-actions')
    if not panel.evaluate('(e) => e.open'):panel.locator('summary').press('Enter')

    # Existing publisher-only link. Abort external navigation before any outside body.
    external_requests = []
    def stop_publisher(route):
        external_requests.append(route.request.url); route.abort()
    context.route('https://suttacentral.net/**', stop_publisher)
    page.get_by_role('button', name='Related texts', exact=True).click()
    publisher = page.get_by_role('region', name='Publisher-only related reading')
    publisher.wait_for(timeout=25000)
    link = publisher.get_by_role('link', name=re.compile('Open publisher site'))
    assert link.get_attribute('href') == 'https://suttacentral.net/mn10'
    assert publisher.locator('.source-access').inner_text() == 'Open publisher site'
    with page.expect_popup() as popup_info:link.click()
    popup = popup_info.value; popup.close()
    assert external_requests and all(x.startswith('https://suttacentral.net/mn10') for x in external_requests)
    record('existing publisher-only link opens externally without copying its body', external_navigation='intercepted and aborted', body_fetched=False)
    context.close()

    # Controlled UI transport fixture: not upstream text, source evidence or ingestion.
    c = browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page = c.new_page(); pending=[]; mode='hold'; translation_requests=[]
    def controlled(route):
        request=route.request; body=request.post_data_json
        if body.get('params',{}).get('name')!='get_translation':route.continue_();return
        translation_requests.append(body['params']['arguments'])
        if mode=='hold':pending.append((route,body));return
        data={'text_id':'mn10','citation':'MN 10','translation_id':'ati:/tipitaka/mn/mn.010.than',
              'translator':'Thanissaro Bhikkhu','source':'Access to Insight',
              'text':'SYNTHETIC UI TEST FIXTURE. Not scripture or a real translation.',
              'attribution':'Synthetic UI fixture; not the named translator’s words.',
              'license':'Synthetic test material only','offset':0,'next_offset':None}
        route.fulfill(json={'jsonrpc':'2.0','id':body['id'],'result':{'structuredContent':data,'content':[{'type':'text','text':json.dumps(data)}]}})
    page.route('**/mcp',controlled)
    open_read(page);sources(page)
    pali = page.locator('.segment .passage').first.inner_text()
    page.get_by_role('button',name=ATI,exact=True).click()
    page.wait_for_function("() => document.querySelector('#pending-requests').hidden === false")
    assert len(pending)==1
    page.locator('#find-panel').evaluate('(e) => e.open = true')
    page.locator('#query').fill('unfinished test query');page.locator('#query').focus()
    held,body=pending.pop()
    message='Controlled provider outage for UI test.'
    held.fulfill(json={'jsonrpc':'2.0','id':body['id'],'result':{'isError':True,'content':[{'type':'text','text':json.dumps({'error':message})}]}})
    page.get_by_role('heading',name='English source unavailable',exact=True).wait_for()
    assert page.evaluate('document.activeElement.id')=='query'
    assert page.locator('#query').input_value()=='unfinished test query'
    assert page.locator('#study .translation').count()==0
    assert page.locator('.segment .passage').first.inner_text()==pali
    assert len(translation_requests)==1
    record('controlled delayed provider failure preserves draft input, focus and original Pāli', synthetic=True)
    mode='success'
    page.get_by_role('button',name='Retry selected source',exact=True).click()
    page.locator('#study .translation').wait_for()
    assert 'SYNTHETIC UI TEST FIXTURE' in page.locator('#study .translation').inner_text()
    assert page.locator('#study > .source-access').inner_text()=='Loads online'
    assert len(translation_requests)==2 and translation_requests[0]==translation_requests[1]
    record('explicit retry keeps the exact selected edition; credited success UI renders', synthetic_transport_fixture=True, actual_translation_proof=False)
    open_read(page,'mn54');sources(page)
    count=len(translation_requests)
    review=page.get_by_role('button',name=re.compile('^Review ')).first
    review.click();page.locator('#scope-consent').wait_for()
    assert not page.locator('#scope-consent').is_checked()
    assert page.get_by_role('button',name='Read reviewed partial source',exact=True).is_disabled()
    assert page.locator('#study > .source-access').inner_text()=='Loads online'
    assert len(translation_requests)==count
    record('existing partial-source scope review and unchecked consent remain mandatory')
    c.close()

    for width in (320,640):
        c=browser.new_context(viewport={'width':width,'height':900});page=c.new_page()
        page.goto(base+'/',wait_until='networkidle');assert not overflow(page)
        open_read(page);assert not overflow(page)
        sources(page);assert not overflow(page)
        record('responsive reflow',CSS_width=width,actual_browser_zoom_test=False,
               note='640 CSS px is the layout-width check for a1280px viewport at200%; it is not a physical browser zoom or device test.')
        c.close()
    assert not errors,errors
    browser.close()

receipt={'schema':'library-access-reader-journey-check-v1','status':'PASS','url':base,
         'browser':'headless installed Chromium','phone_viewport':[390,844],
         'checks':checks,'uncaught_page_errors':errors,
         'live_probe_requested':args.live,'synthetic_source_response_tests_distinct':True,
         'physical_device_human_screen_reader_or_native_OS_clipboard':False,
         'seconds':round(time.monotonic()-started,3)}
(out/'ACCESS_JOURNEY_RESULT.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':'PASS','checks':len(checks),'seconds':receipt['seconds'],
                  'result':str(out/'ACCESS_JOURNEY_RESULT.json')}))
