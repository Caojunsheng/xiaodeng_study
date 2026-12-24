"""Exercise the home animal loop with real playback in mobile Chromium."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.set_default_timeout(5000)
    p.goto(url)
    ev = p.evaluate
    ev("""()=>{
      teacher.en='recording';
      window.log=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        log.push(this.buffer);
        return start.apply(this,args);
      }
    }""")
    p.tap('[data-play=garden]')
    p.evaluate("animalPage(all.get('cat'))")
    p.wait_for_selector('.world')
    effects = {k:'audio/nature/'+v+'.mp3' for k,v in dict(
        cat='cat',dog='dog',panda='crunch',lion='roar',
        monkey='chatter',elephant='trumpet',giraffe='crunch',cow='cow',sheep='sheep',
        pig='pig',duck='quack',chicken='hen',frog='frog').items()}
    visited = set()
    for n in range(24):
        animal = ev("$('.z-land').dataset.subject")
        assert animal not in visited
        visited.add(animal)
        assert ev("""()=>{
          const b=$('[data-friend]').getBoundingClientRect();
          return !$('.z-buttons, .zoo [data-play], .zoo [data-action]')
            && Math.abs(b.x+b.width/2-innerWidth/2)<1
            && b.bottom<$('nav').getBoundingClientRect().top;
        }"""), animal
        p.wait_for_function('log.length>0')
        assert ev("""async()=>log[0]===await audioBuffer(clipURL(all.get($('.z-land').dataset.subject)))""")
        assert ev("""()=>{
          log.length=0;
          const stage=$('.z-land');
          const runs=()=>stage.getAnimations({subtree:true});
          const caption=$('.z-caption'), top=$('[data-friend]').offsetTop;
          if(runs().length||!caption.hidden)return false;
          for(let i=0;i<4;i++){
            const old=runs();
            stage.click();
            if(!runs().some(a=>!old.includes(a)))return false;
          }
          return !caption.hidden && caption.querySelector('b').textContent.includes('The ')
            && caption.querySelector('small').textContent.endsWith('。')
            && top===$('[data-friend]').offsetTop;
        }"""), animal
        effect = effects.get(animal)
        p.wait_for_function('log.length>='+('2' if effect else '1'))
        assert ev("async url=>log[0]===await audioBuffer(url)", f"audio/actions/{animal}.mp3?v=2"), animal
        if effect:
            assert ev("async url=>log[1]===await audioBuffer(url)", effect)
        assert ev('log.length') == (2 if effect else 1), animal
        ev("log.length=0;$('.z-caption').click()")
        p.wait_for_function("log.length===1")
        assert ev("async url=>log[0]===await audioBuffer(url)", f"audio/actions/{animal}.mp3?v=2")
        ev("log.length=0;$('.z-label').click()")
        p.wait_for_function("log.length===1")
        assert ev("""async()=>log[0]===await audioBuffer(clipURL(all.get($('.z-land').dataset.subject)))""")
        assert p.locator('.z-call').count()==int(bool(effect)), animal
        if effect:
            for _ in range(2):
                ev('log.length=0')
                p.tap('.z-call')
                p.wait_for_function('log.length===1')
                assert ev("async url=>log[0]===await audioBuffer(url)", effect), animal
        print(animal, 'OK', flush=True)
        ev("log.length=0;$('[data-friend]').click()")
    p.tap('#audioSwitch')
    ev("log.length=0;$('.z-land').click();$('[data-friend]').click()")
    p.wait_for_timeout(350)
    assert ev('!log.length')
    p.tap('.z-label')
    p.wait_for_function('log.length===1')
    p.tap('#audioSwitch')
    ev("""()=>{animalPage(all.get('cat'));$('.z-land').click()}""")
    p.wait_for_function('playing!==null')
    ev("""()=>{for(let n=0;n<10;n++)$('[data-friend]').click();log.length=0}""")
    p.wait_for_timeout(2500)
    assert ev("""async()=>log.length===1&&log[0]===await audioBuffer(clipURL(all.get($('.z-land').dataset.subject)))""")
    assert not errors, errors
    browser.close()
