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
    def seed(stage,mode='Challenge',broken=False):
        x=5.8 if stage==2 else 14
        pose=dict(player=dict(x=x,z=9),milo=dict(x=x-1,z=9),rotation=1.5,location='street',safeSpawn=dict(x=x,z=9),camera=dict(yaw=2.4,pitch=.2,first=False,zoom=30 if broken else 3))
        page.goto(origin+'reset.html')
        page.evaluate("""([key,v])=>{localStorage.clear();localStorage.setItem(key,JSON.stringify(v))}""",
            [KEY,dict(stage=stage,pose=pose,words=['Jar']+(['word'+str(n) for n in range(9999)]+[False] if broken else []),learning=dict(mode=mode,seen=[]))])
        page.goto(origin)
        if broken: page.get_by_text('Đã hiểu').click()
        talk(stage)
    def talk(stage):
        page.wait_for_function("n=>document.querySelector('.action')?.innerText.includes(n)",arg='Mia' if stage==2 else 'Sam')
        page.keyboard.press('e')
        page.wait_for_selector('input[name=response]')
    def reply(text,stage):
        page.fill('[name=response]',text)
        page.keyboard.press('Enter')
        page.wait_for_selector('[role=status]')
        actual=page.evaluate("k=>JSON.parse(localStorage.getItem(k))",KEY)
        print(text,actual['stage'],page.locator('[role=status]').inner_text()[:120])
        assert actual['stage']==stage
        return actual
    seed(2,broken=True)
    for text in ['I hate water.','water','Some water please']:
        reply(text,2)
    a=reply('My dog does not have any water. Could you give him some?',3)
    assert len(a['words'])==10000 and a['learning']['mia']=='typed'
    seed(2)
    reply('Could I have some water for my dog?',3)
    seed(3)
    reply('This is not Milo.',3)
    reply('Yes, this is Milo.',4)
    seed(2,'Practice')
    page.get_by_text('Xem gợi ý').click()
    page.reload()
    talk(2)
    assert reply('Could I have some water for my dog?',3)['learning']['mia']=='assisted'
    page.reload()
    page.wait_for_selector('section strong')
    events=page.evaluate("""async()=>new Promise(resolve=>{
    const r=indexedDB.open('maple-journey')
    r.onsuccess=()=>{const q=r.result.transaction('events').objectStore('events').getAll()
    q.onsuccess=()=>resolve(q.result.map(x=>[x.id,x.event.kind,x.event.hintLevel]))}
    })""")
    print('offline rows',len(events))
    assert len({e[0] for e in events})==len(events)>=9
    assert any(e[1]=='hint' and e[2]==5 for e in events)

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
