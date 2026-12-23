"""Cold restart with both optional packs, without the HTTP cache."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which("chromium"))
    ctx=b.new_context(viewport=dict(width=375,height=667),is_mobile=True,has_touch=True)
    p=ctx.new_page()
    p.goto(url)
    p.wait_for_function("!!navigator.serviceWorker.controller")
    p.tap('#parent')
    p.wait_for_selector('#packs .secondary')
    for i in range(2):
        p.locator('#packs .secondary').nth(i).click()
        p.wait_for_function("i=>document.querySelectorAll('#packs .secondary')[i]?.textContent==='重新下载'",arg=i,timeout=90000)
        print('pack',i,'ready',flush=True)
    p.evaluate("""async()=>{for(const key of await caches.keys()) if(key.startsWith('dengdeng-media-'))await caches.delete(key)}""")
    p.close()
    ctx.set_offline(True)
    p=ctx.new_page()
    ctx.new_cdp_session(p).send('Network.setCacheDisabled',{'cacheDisabled':True})
    p.goto(url)
    for key,selector in [('cat','[data-play=garden]'),('excavator','[data-id=excavator]')]:
        p.tap(selector)
        p.wait_for_selector('.world' if key=='cat' else '.story')
        p.tap('.z-land' if key=='cat' else '.main-toy')
        p.wait_for_function("async url=>playing?.buffer===await audioBuffer(url)",arg='audio/actions/'+key+'.mp3'+('?v=2' if key=='cat' else ''))
        print(key,'offline OK',flush=True)
        p.evaluate("navigate('home')")
    p.tap('#parent')
    p.wait_for_selector('#packs .actions button:not([hidden]):last-child')
    p.locator('#packs .actions button:last-child').first.click()
    p.wait_for_function("async()=>!(await caches.keys()).some(k=>k.includes('-play-')&&k.includes('/0-'))")
    assert p.evaluate("stat(all.get('cat')).seen>0")
    b.close()
