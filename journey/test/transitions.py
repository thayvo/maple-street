"""Exercise the real engine in isolation, with no debug globals in the shipped game."""
from pathlib import Path
import os
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    script = Path(tmp) / 'probe.js'
    subprocess.run(['node_modules/.bin/esbuild','src/GameEngine.ts','--bundle',
                    '--global-name=Journey','--outfile='+str(script)],cwd=root,check=True)
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':480,'height':270})
    page.set_content('<canvas width="480" height="270"></canvas>')
    page.add_script_tag(path=str(script))
    page.on('pageerror',lambda e: print('ERROR',e))
    dev = page.context.new_cdp_session(page)
    def sample():
        dev.send('HeapProfiler.collectGarbage')
        counts = page.evaluate('game.resources()')
        print(counts, 'JS heap bytes',dev.send('Runtime.getHeapUsage')['usedSize'])
        return counts
    page.evaluate("""()=>{
      const bridge={stage:1,paused:false,checkpoint(){},report(v){window.metrics=v},
       interact(){},status(){},returnHome(){},outside(){}}
      window.game=Journey.start(document.querySelector('canvas'),bridge)
      window.travel=(key,z)=>new Promise((resolve,reject)=>{
        game.keys.add(key);game.keys.add('shift')
        const start=performance.now()
        function tick(){
          const pose=game.snapshot()
          if((key==='w'?pose.player.z>=z:pose.player.z<=z)){
            game.keys.clear();resolve(pose);return
          }
          if(performance.now()-start>20000){reject(Error('stuck'));return}
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
    }""")
    page.wait_for_function('window.metrics')
    page.evaluate("travel('s',-3.3)")
    assert page.evaluate("game.view.camera.position.z > -4.91")
    print('camera clear')
    for i in range(4):
        out=page.evaluate("travel('w',7.4)")
        assert out['milo']['z']>4 and abs(out['milo']['x'])<1.1, out
        back=page.evaluate("travel('s',1.4)")
        assert back['milo']['z']<4, back
        print('round trip',i+1)
        if not i:
            before=sample()
    assert sample()==before
    for quality in ['Low','Medium','High']:
        page.evaluate("q=>game.quality(q)",quality)
        page.wait_for_timeout(2350)
        print(quality,page.evaluate('window.metrics'))
    page.evaluate("game.dispose()")
    assert page.evaluate("game.view.camera.getScene().isDisposed")
    print('disposed')
    browser.close()
