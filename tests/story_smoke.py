"""Real playback and caption checks for the second set of interactive scenes."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width':375,'height':667}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url)
    ev = page.evaluate
    ev("teacher.en='recording';data.auto=true")
    page.tap('[data-id=excavator]')
    page.wait_for_selector('.storyStage')
    for name, count in [('excavator',3), ('bus',3), ('car',2)]:
        if name!='excavator':
            ev("id=>park.open('scene',id)",name)
        for n in range(count):
            page.tap('.main-toy')
            key = name+(str(n) if n else '')
            page.wait_for_function("async k=>playing?.buffer===await audioBuffer('audio/actions/'+k+'.mp3')",arg=key,timeout=5000)
            assert ev("$('.stage').dataset.phase") == key
            assert ev("$('.phrase small').innerText.length>0")
            ev("$('.main-toy').click()")
            assert ev("$('.stage').dataset.phase") == key
            page.wait_for_function("!playing")
            page.wait_for_timeout(450)
        print(name,'OK')
    ev("data.auto=false;data.still=true")
    for name in 'apple banana lamp umbrella carrot milk red blue rain flower clap eye hat boots crab whale'.split():
        ev("id=>{park.open('scene',id);$('.main-toy').click();$('.phrase').click()}",name)
        page.wait_for_function("async k=>playing?.buffer===await audioBuffer('audio/actions/'+k+'.mp3')",arg=name,timeout=5000)
        assert ev("$('.stage').dataset.phase") == name
    for name in ['cat','rabbit','dog','elephant']:
        ev('id=>animalPage(all.get(id))',name)
        page.wait_for_selector('.world')
        ev("$('.z-land').click()")
        page.wait_for_timeout(250)
        ev("$('.z-land').click();$('.z-caption').click()")
        page.wait_for_function("async k=>playing?.buffer===await audioBuffer('audio/actions/'+k+'2.mp3')",arg=name,timeout=5000)
    ev("park.open('hide')")
    assert page.locator('.bush').count()==2
    ev("park.open('more-hide')")
    assert page.locator('.bush').count()==3
    assert not errors,errors
    print('All 28 new recordings, steps and clues OK')
    browser.close()
