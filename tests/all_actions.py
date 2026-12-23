"""Verify all captions, animation targets and action recordings in mobile Chromium."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'))
    p = b.new_page(viewport=dict(width=375,height=667),is_mobile=True,has_touch=True)
    p.set_default_timeout(30000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(url)
    p.tap('[data-play=park]')
    p.wait_for_selector('.game-list')
    p.evaluate("""async()=>{
      await getFriends(); data.auto=false;teacher.en='recording';
      let t=0; performance.now=()=>t+=3000;
      window.tracks=new Set();
    }""")
    for group in range(10):
        print(group,p.evaluate("""async n=>{
          for(const i of topics[n].items){
            if(n) park.open('scene',i.id);else animalPage(i);
            const count=n?({bus:3,car:2,excavator:3}[i.id]||1):(['cat','dog','rabbit','elephant'].includes(i.id)?3:2);
            for(let k=0;k<count;k++){
              const key=i.id+(k?k+(n?0:1):'');
              const stage=$(n?'.stage':'.z-land');
              const before=stage.getAnimations({subtree:true});
              $(n?'.main-toy':'.z-land').click();
              const caption=$(n?'.phrase':'.z-caption');
              if(!caption?.querySelector('small')?.innerText||!caption.querySelector('b')?.textContent)throw Error('caption '+key);
              const changes=stage.getAnimations({subtree:true}).filter(a=>!before.includes(a));
              if(!changes.length&&i.id!=='rain') throw Error('no motion '+key);
              caption.click();
              const url='audio/actions/'+key+'.mp3'+(!n&&!k?'?v=2':'');
              const buffer=await audioBuffer(url);
              if(playing?.buffer!==buffer||buffer.duration<.3)throw Error('voice '+key);
              tracks.add(key);
              stopSound();
            }
          }
          return tracks.size;
        }""",group),flush=True)
    assert p.evaluate('tracks.size')==275
    assert not errors,errors
    b.close()
