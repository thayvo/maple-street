"""Playwright checks for the production preview. Run after npm run build."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

KEY = 'mapleJourney.preview.v1'


def run(page):
    origin=page.url.split('?')[0]
    page.route('**/reset.html', lambda r: r.fulfill(content_type='text/html',body='<p>Reset</p>'))
    def seed(data):
        page.goto(origin+'reset.html')
        page.evaluate("""([key,v])=>{
          localStorage.clear()
          localStorage.setItem(key,JSON.stringify(v))
        }""", [KEY, data])
        page.goto(origin)
        page.wait_for_selector('section strong')
        page.wait_for_function("!document.querySelector('aside:not([role])')")

    def read():
        page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", KEY)

    def action(text):
        page.keyboard.press('e')
        page.get_by_text(text, exact=True).first.click()
        page.wait_for_selector('[role=dialog]', state='hidden')
        page.wait_for_timeout(450)

    for stage in range(7):
        seed(dict(stage=stage, words=['Jar'], completed=['city:staff:1-0']))
        page.keyboard.press('v')
        page.wait_for_timeout(260)
        a = read()
        pose = a['pose']
        assert a['version'] == 2 and pose['camera']['first']
        assert pose['location'] == ('home' if stage in (0,5,6) else 'street')
        page.reload()
        page.wait_for_selector('section strong')
        page.wait_for_function("!document.querySelector('aside')")
        page.keyboard.press('v')
        page.keyboard.press('v')
        b = read()
        assert b['stage'] == stage and b['words'] == ['Jar']
        assert b['pose']['player'] == pose['player']
        assert b['pose']['camera'] == pose['camera']
        assert b['pose']['rotation'] == pose['rotation']
        print('reload', stage, pose['location'])

    page.goto(origin+'reset.html')
    page.evaluate("""key=>{localStorage.clear()
       localStorage.setItem(key,'{bad')
       localStorage.setItem('mapleV1',JSON.stringify({stage:4,words:['Moss']}))
    }""", KEY)
    page.goto(origin)
    page.wait_for_selector('[role=alert]')
    assert '4/6' in page.locator('section strong').inner_text()
    page.get_by_text('Đã hiểu').click()
    page.keyboard.press('v')
    assert read()['pose']['location'] == 'street'
    assert page.evaluate("Object.values(localStorage).includes('{bad')")
    print('recovery OK')

    seed(dict(stage=5, words=['Jar'], learning={'mode':'Practice','seen':[]}))
    action('Cầm bát lên')
    page.keyboard.down('w')
    page.wait_for_function("document.querySelector('.action')?.innerText.includes('Bồn rửa')")
    page.keyboard.up('w')
    action('Mở vòi nước')
    action('Hứng nước vào bát')
    assert read()['pose']['house']['bowl'] == 'full'
    action('Đặt bát xuống')
    action('Cho Milo uống nước')
    assert read()['stage'] == 6
    print('water sequence OK')

    # A saved camera looking at Mia. Typing must not trigger shortcuts.
    pose = dict(player=dict(x=5.8,z=9), milo=dict(x=5,z=9),
                rotation=1.5,location='street',safeSpawn=dict(x=5,z=9),
                camera=dict(yaw=2.4,pitch=.2,first=False,zoom=3.1))
    seed(dict(stage=2,words=[],pose=pose,learning={'mode':'Practice','seen':[]}))
    page.wait_for_function("document.querySelector('.action')?.innerText.includes('Mia')")
    page.keyboard.press('e')
    page.wait_for_selector('input[name=response]')
    assert page.locator('input[name=response]').input_value()==''
    page.keyboard.type('wasd ever')
    assert page.locator('input[name=response]').input_value() == 'wasd ever'
    assert read()['pose']['player'] == pose['player']
    assert read()['pose']['camera'] == pose['camera']
    page.get_by_text('Xem gợi ý').click()
    page.get_by_text('Could I get some water for Milo?', exact=True).click()
    assert read()['stage'] == 2
    page.keyboard.press('Enter')
    assert read()['learning']['mia'] == 'assisted'
    print('typing and hint OK')
    seed(dict(stage=2,words=['Jar'],pose=pose,learning={'mode':'Challenge','seen':[]}))
    page.wait_for_function("document.querySelector('.action')?.innerText.includes('Mia')")
    page.keyboard.press('e')
    page.wait_for_selector('input[name=response]')
    assert not page.get_by_text('Xem gợi ý').count()
    assert not page.get_by_text('Could I get some water for Milo?').count()
    page.keyboard.type('Could I have some water for my dog?')
    page.keyboard.press('Enter')
    assert read()['stage']==3 and read()['learning']['mia']=='typed'
    print('Challenge OK')


if __name__ == '__main__':
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1] / 'dist')
    with ThreadingHTTPServer(('127.0.0.1',0), handler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width':680,'height':400})
        page.on('pageerror', lambda e: print('ERROR',e))
        page.goto('http://127.0.0.1:'+str(server.server_port))
        page.wait_for_selector('.action')
        run(page)
        browser.close()
        server.shutdown()
        print('PASS')
