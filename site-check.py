from pathlib import Path
import json
from playwright.sync_api import sync_playwright

out = Path('artifacts')
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe', headless=True, args=['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1440,'height':1000}, device_scale_factor=1)
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto('http://127.0.0.1:5173', wait_until='networkidle')
    page.locator('.loki-preloader').wait_for(state='detached', timeout=10000)
    assert page.locator('.App').get_attribute('inert') is None
    assert page.locator('.origin-background').evaluate('(image) => image.complete && image.naturalWidth > 1000')
    page.locator('video').evaluate('(video) => video.pause()')
    print('Home loaded', flush=True)
    page.locator('#about').scroll_into_view_if_needed()
    page.wait_for_timeout(1200)
    cube=page.locator('.tesseract-canvas-container')
    assert cube.locator('canvas').count()==1, '3D canvas missing'
    box=cube.bounding_box()
    print('3D canvas ready', flush=True)
    page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
    page.mouse.down()
    page.mouse.move(box['x']+box['width']/2+140,box['y']+box['height']/2-60,steps=20)
    page.mouse.up()
    page.wait_for_timeout(500)
    print('Cube drag complete', flush=True)
    page.locator('.site-menu a[href="#/events"]').click()
    page.wait_for_timeout(1200)
    assert page.locator('.event-card').count()==25
    page.get_by_role('tab',name='01 / THE AVENGERS').click()
    assert page.locator('.event-card').count()==5
    page.get_by_role('button',name='ALL REALITIES',exact=True).click()
    page.get_by_role('textbox',name='Search events').fill('Nexus Hack')
    assert page.locator('.event-card').count()==1
    page.locator('.event-card').click()
    page.get_by_role('button',name='+ ADD TO MY MISSION',exact=True).click()
    assert page.get_by_role('button',name='SAVED TO MY MISSION - REMOVE').count()==1
    page.keyboard.press('Escape')
    assert page.get_by_role('dialog').count()==0
    page.get_by_role('button',name='Clear search').click()
    page.get_by_role('button',name='MY MISSION',exact=False).click()
    assert page.locator('.event-card').count()==1
    page.reload(wait_until='networkidle')
    page.locator('.loki-preloader').wait_for(state='detached', timeout=10000)
    page.get_by_role('button',name='MY MISSION',exact=False).click()
    assert page.locator('.event-card').count()==1, 'Shortlist did not survive reload'
    page.get_by_role('button',name='MY MISSION',exact=False).click()
    page.get_by_role('textbox',name='Search events').fill('nothing-matches')
    assert page.locator('.event-empty').count()==1
    page.get_by_role('button',name='EXPLORE ALL EVENTS').click()
    page.wait_for_timeout(1000)
    print('Event filters, modal, persistence and empty state passed', flush=True)
    page.locator('.site-menu a[href="#chronicles"]').click()
    page.wait_for_timeout(1000)
    assert page.locator('#chronicles').count()==1
    page.locator('#faq').scroll_into_view_if_needed()
    page.locator('summary').filter(has_text='How can I register?').click()
    assert page.locator('details[open]').count()==1
    page.set_viewport_size({'width':390,'height':844})
    page.goto('http://127.0.0.1:5173/#home', wait_until='networkidle')
    page.locator('.loki-preloader').wait_for(state='detached', timeout=10000)
    page.wait_for_timeout(1000)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile horizontal overflow'
    page.get_by_role('button',name='MENU').click()
    page.locator('.site-menu a[href="#/events"]').click()
    page.wait_for_timeout(1000)
    assert page.locator('.event-card').count()==25
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Event mobile overflow'
    page.screenshot(path=str(out/'events-mobile.png'),timeout=10000)
    print('Mobile passed', flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.reload(wait_until='networkidle')
    page.locator('.loki-preloader').wait_for(state='detached', timeout=10000)
    assert page.locator('.events-heading').is_visible()
    print(json.dumps({'checks':'desktop, mobile, cube drag, stone filter, search, modal, shortlist, persistence, empty state, FAQ, navigation, reduced motion','browser_errors':errors},indent=2))
    browser.close()
    if errors: raise SystemExit(1)
