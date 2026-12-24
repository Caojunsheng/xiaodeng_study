from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=375,height=667),is_mobile=True,has_touch=True)
    p.set_default_timeout(6000)
    p.on('pageerror',lambda e:print(e))
    p.goto(url)
    p.tap('[data-play=garden]')
    seen=set()
    for n in range(3):
        p.wait_for_function("$('.world')?.style.opacity==='0'")
        key=p.evaluate("$('.z-land').dataset.subject")
        seen.add(key)
        for w,h in [(320,568),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            assert p.evaluate("$('.booktop').getBoundingClientRect().top>=0 && $('[data-friend]').getBoundingClientRect().bottom<=innerHeight")
        p.screenshot(path='/tmp/book'+key+'.png')
        for sel,file in [('.z-land','nature/'+('quack' if key=='duck' else key)+'.mp3'),('.prop','actions/'+key+'.mp3'+('?v=2' if key=='cat' else ''))]:
            p.evaluate("async f=>{window.track=await audioBuffer('audio/'+f)}",file)
            p.tap(sel)
            p.wait_for_function("playing?.buffer===track")
            p.wait_for_function("$('.z-land').style.backgroundPosition!=='0% 0%'")
        print(key,'OK')
        p.tap('[data-friend]')
    assert seen=={'dog','cat','duck'}
    p.wait_for_selector('.zoo')
    b.close()
