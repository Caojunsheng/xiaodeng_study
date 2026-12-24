"""Regression checks for repeated taps, quiet mode, layout and media caching."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport={'width': 375, 'height': 667}, is_mobile=True, has_touch=True)
    p.set_default_timeout(8000)
    p.goto(url)
    ev = p.evaluate
    p.wait_for_function('navigator.serviceWorker.controller !== null')
    ev("teacher.en='recording'")
    p.tap('[data-play=garden]')
    p.evaluate("animalPage(all.get('cat'))")
    p.wait_for_selector('.world')
    p.tap('.z-land')
    ev("async()=>{window.expected=await audioBuffer('audio/actions/cat.mp3?v=2')}")
    p.wait_for_function("playing?.buffer===expected")
    ev("window.first=playing")
    p.wait_for_timeout(600)
    p.tap('.z-land')
    assert ev('first===playing')
    p.wait_for_function('first!==playing')
    p.tap('.z-land')
    ev("async()=>{window.expected=await audioBuffer('audio/actions/cat2.mp3')}")
    p.wait_for_function("playing?.buffer===expected")
    p.wait_for_function("async()=>!!await caches.match('audio/actions/cat.mp3?v=2')")
    p.wait_for_function("async()=>!!await caches.match('images/cards/cat.webp')")
    p.reload()
    # The app's in-memory buffers are now empty. Verify both types without network.
    p.context.set_offline(True)
    assert ev("""async()=> (await fetch('audio/actions/cat.mp3?v=2',{cache:'no-store'})).ok""")
    assert ev("""async()=> (await fetch('images/cards/cat.webp',{cache:'no-store'})).ok""")
    p.context.set_offline(False)
    ev("navigate('home');data.quiet=true")
    p.tap('[data-play=park]')
    p.tap('[data-play=sound]')
    p.wait_for_function("playing!==null")
    ev("park.open('ocean');$('.swimmer').click()")
    p.wait_for_timeout(850)
    assert ev("$('.swimmer svg').getAnimations().some(a=>a.animationName==='glide'&&a.playState==='running')")
    ev("data.auto=false;teacher.advance='manual'")
    for width, height in [(320,568),(375,667),(390,844),(844,390),(568,320),(412,780)]:
        p.set_viewport_size({'width':width, 'height':height})
        ev("""()=>{
          function visible(sel){
            const b=$(sel).getBoundingClientRect();
            const limit=$('nav').offsetHeight?$('nav').getBoundingClientRect().top:innerHeight;
            if(!b.width||b.top<0||b.bottom>limit||b.left<0||b.right>innerWidth)
              throw Error(innerWidth+' '+sel+' '+b.bottom+' / '+limit);
          }
          start([all.get('helicopter')]);
          visible('[data-action=next]');
          $('.explore').click();
          visible('[data-play=resume]');
          for(const mode of ['feed','road','bubble','sound','hide']){
            park.open(mode);
            visible('.choices');
            $('[data-choice="'+session.questions[0].id+'"]').click();
            visible('#advance');
          }
        }""")
    browser.close()
    print('Playback, quiet mode, cache, ocean and mobile controls OK')
