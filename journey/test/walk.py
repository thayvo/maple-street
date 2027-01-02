"""Run after npm run build. Requires Playwright for Python and Chromium."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


def walk(page):
    original = dict(stage=0, words=["Jar"], completed=["city:staff:0-0"])
    page.evaluate("(v)=>localStorage.setItem('mapleV1',JSON.stringify(v))", original)
    page.reload()
    page.wait_for_selector(".action")
    page.on("pageerror", lambda err: print(err))
    press = page.keyboard.press

    def stage(number):
        page.wait_for_function(
            "n=>document.querySelector('section strong')?.innerText===n+'/6'",
            arg=number)
        print("stage", number, flush=True)

    def move(key, name):
        # Stop on the first frame showing the prompt or the desired compass bearing.
        page.evaluate("""([key,name])=>new Promise((resolve,reject)=>{
          const event=t=>window.dispatchEvent(new KeyboardEvent(t,{key}))
          event('keydown')
          const start=performance.now()
          function frame(){
            const compass=document.querySelector('section i')
            const angle=parseInt(compass?.style.transform.slice(7))
            const reached=name==='sidewalk'?angle>=98:
              name==='gate'?Math.abs(angle)>=176:
              document.querySelector('.action')?.innerText.includes(name)
            if(reached||performance.now()-start>45000){
              event('keyup')
              if(reached)resolve()
              else reject(Error('Unreachable: '+name))
              return
            }
            requestAnimationFrame(frame)
          }
          requestAnimationFrame(frame)
        })""", [key, name])

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    def use():
        press("e")
        page.wait_for_selector("[role=dialog]")

    def close():
        press("Escape")
        page.wait_for_selector("[role=dialog]", state="hidden")

    def step(name):
        assert page.evaluate("JSON.parse(localStorage['mapleJourney.preview.v1']).action")==name, name
    use()
    step('find-leash')
    click("▶ Nghe")
    page.wait_for_function("window.played?.includes('dog.mp3')")
    click("Đeo dây dắt")
    stage(1)
    step("walk-outside")
    move("w", "Rêu")
    step("find-moss")
    use()
    assert "mɔs" in page.locator("article").inner_text()
    click("▶ Nghe")
    page.wait_for_function("window.played?.includes('moss.mp3')")
    close()
    stage(2)
    step("request-water")
    move("w", "sidewalk")
    move("d", "Mia")
    use()
    page.fill("input", "No water")
    press("Enter")
    page.wait_for_selector("[role=status]")
    stage(2)
    page.fill("input", "Could I have some water for my dog?")
    press("Enter")
    stage(3)
    step("introduce-milo")
    close()
    move("d", "Sam")
    use()
    click("Yes, this is Milo.")
    stage(4)
    step("return-home")
    close()
    move("a", "gate")
    move("s", "Cái bát")
    stage(5)
    step("find-bowl")
    use()
    step("give-water")
    click("Cho Milo uống nước")
    stage(6)
    page.reload()
    stage(6)
    click("Chơi lại · Giữ sổ từ")
    stage(0)
    assert page.evaluate("JSON.parse(localStorage.mapleV1)") == original
    saved = page.evaluate("JSON.parse(localStorage['mapleJourney.preview.v1'])")
    assert saved["completed"] == original["completed"]
    assert {"Jar", "Dog", "Leash", "Moss", "Front door", "Bowl"} <= set(saved["words"])


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1] / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                    args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 640, "height": 360})
        page.add_init_script("""const play=HTMLMediaElement.prototype.play
          HTMLMediaElement.prototype.play=function(){
            this.addEventListener('playing',()=>window.played=this.src,{once:true})
            return play.call(this)
          }""")
        page.goto("http://127.0.0.1:"+str(server.server_port))
        walk(page)
        browser.close()
        server.shutdown()
        print("PASS")
