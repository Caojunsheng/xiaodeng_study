"""Reproduce non-finishing device speech and saved auto-read preferences."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for mode in ['stalled','manual','default','named']:
        p=b.new_page(viewport=dict(width=375,height=667),is_mobile=True,has_touch=True)
        p.set_default_timeout(5000)
        p.add_init_script("""window.started=[];
          const play=AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start=function(...args){
            started.push(this.buffer);
            return play.apply(this,args)
          }""")
        if mode in ('stalled','named'):
            p.add_init_script("""speechSynthesis.getVoices=()=>[{name:'Samantha',lang:'en-US',localService:true}];
              speechSynthesis.speak=u=>u.onstart();
              window.SpeechSynthesisUtterance=class {};""")
        p.goto(url)
        if mode=='named':
            p.evaluate("teacher.en='Samantha'")
        if mode=='manual':
            p.tap('#audioSwitch')
            p.reload()
        p.tap('[data-play=garden]')
        p.wait_for_selector('.world')
        p.tap('.z-land')
        p.wait_for_function("started.length>=1",timeout=8000)
        print(mode,p.evaluate('started.map(x=>x.duration)'),flush=True)
        def check(index,clip):
            assert p.evaluate("async ([n,file])=>started[n]===await audioBuffer('audio/'+file)",[index,clip])
        if mode=='manual':
            check(0,'actions/cat.mp3?v=2')
            p.tap('#audioSwitch')
        else:
            check(0,'clips/cat.mp3')
        p.wait_for_function('started.length>=2')
        check(1,'clips/cat.mp3' if mode=='manual' else 'actions/cat.mp3?v=2')
        p.evaluate('started.length=0')
        p.tap('[data-friend]')
        key=p.locator('.z-land').get_attribute('data-subject')
        p.tap('.z-land')
        p.wait_for_function('started.length>=2')
        check(0,'clips/'+key+'.mp3')
        check(1,'actions/'+key+'.mp3?v=2')
        p.close()
    b.close()
