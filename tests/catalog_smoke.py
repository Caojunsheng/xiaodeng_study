"""Full mobile catalog checks. Run with python3 tests/catalog_smoke.py."""
from park_smoke import local_server, sync_playwright, which

CHECK = """async group => {
  const cars=group===topics.length;
  const items=cars?[...all.values()].filter(i=>i.car):topics[group].items;
  let id;
  function check(value,what){if(!value)throw Error(id+' '+what)}
  async function until(test,msg){
    const end=performance.now()+3500;
    while(!test()){
      check(performance.now()<end,msg);
      await new Promise(r=>setTimeout(r,10));
    }
  }
  async function hear(item,trigger,ask=false){
    const last=playing;
    trigger();
    await until(()=>playing && playing!==last,'no playback');
    check(playing.buffer===await audioBuffer(clipURL(item,ask)),'wrong recording');
  }
  if(cars){
    navigate('cars');
    for(const i of items){
      id=i.id;
      const b=$('[data-brand="'+id+'"]');
      check(b.innerText.includes(i.zh),'logo');
      await hear(i,()=>b.click());
      check(b.getAttribute('aria-pressed')==='true','selection');
    }
  }
  for(const i of items){
    id=i.id;
    await hear(i,()=>start([i]));
    const b=$('[data-say="'+id+'"]');
    check(b && root.textContent.includes(i.zh) && (cars||root.textContent.includes(i.en)),'label');
    if(pictures[id]){
      const img=new Image();
      img.src=b.querySelector('image').getAttribute('href');
      check(img.src.endsWith(cardURL(id)),'wrong card');
      await img.decode();
    }else check(b.querySelector('circle').getAttribute('fill')===swatches[id],'color');
    await hear(i,()=>b.click());
    if(!group){
      await until(()=>$('.world'),'missing artwork');
      const stage=$('.z-land');
      check(stage.dataset.subject===id,'animal');
      for(const el of [stage,...document.querySelectorAll('.z-buttons button')]){
        el.click();
        check(stage.getAnimations({subtree:true}).some(a=>a.effect.getTiming().iterations!==Infinity),'motion');
      }
    }else if(!cars){
      await hear(i,()=>$('.explore').click());
      check($('.stage').dataset.subject===id,'scene');
      $('.main-toy').click();
      check($('.stage.active.changed'),'action');
      $('[data-play=sun]').click();
      $('[data-play=fly]').click();
      check($('.flutter.away') && $('.sunny').textContent==='🌞','decorations');
      await hear(i,()=>$('.caption').click());
      $('[data-play=resume]').click();
      check(view==='lesson' && $('[data-say="'+id+'"]'),'resume');
    }
    await hear(i,()=>$('[data-action=next]').click(),true);
    $('[data-choice="'+id+'"]').click();
    check(session.done && $('#cheer').textContent.includes('登登，你真棒'),'answer');
  }
  if(!cars){
    data.auto=false;
    park.open('park');
    if(group)park.open('scene',items[0].id);
    else animalPage(items[0]);
    const turns=[];
    for(let n=0;n<2;n++){
      const round=[];
      for(const i of items){
        id=$('[data-subject]').dataset.subject;
        check(!round.includes(id)&&items.some(k=>k.id===id),'shuffle');
        round.push(id);
        $('.actions [data-play=scene], [data-friend]').click();
        check($('[data-subject]').dataset.subject!==id,'repeat');
      }
      turns.push(round.join());
    }
    check(turns[0]!==turns[1],'fixed order');
    data.auto=true;
  }
  return [cars?'车标':topics[group].name,items.length];
}"""

if __name__ == '__main__':
    with local_server() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        p.goto(url)
        p.tap('[data-play=park]')
        p.wait_for_function('!!park')
        p.evaluate("teacher.en=teacher.zh='recording';teacher.advance='manual'")
        for group in range(11):
            print(*p.evaluate(CHECK, group), 'OK', flush=True)
        for width in (320, 360, 390, 430, 768):
            p.set_viewport_size({'width': width, 'height': 740})
            p.evaluate("navigate('cars')")
            assert p.evaluate("""()=>{
              const b=$('.brand-actions .primary');
              return document.body.scrollWidth<=innerWidth && b.scrollWidth<=b.clientWidth
                && b.querySelector('span').getClientRects().length===1;
            }"""), width
        assert not errors, errors
        browser.close()
