"""Cold start, competing inputs, hint accuracy and simultaneous animation tracks."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport=dict(width=320, height=568), is_mobile=True,
                            has_touch=True, service_workers="block")
    pending = []
    page.route("**/park.js?*", lambda route: pending.append(route))
    page.add_init_script("""
      window.starts=0;
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        starts++;
        return start.apply(this,args);
      };
    """)
    page.goto(url)
    page.evaluate("teacher.en='recording'")
    page.tap('[data-id=excavator]')
    page.tap('[data-id=excavator]')
    page.wait_for_function('starts===1')
    assert len(pending)==1
    pending.pop().continue_()
    page.wait_for_selector('.main-toy')
    page.wait_for_function('!opening')
    assert page.evaluate('starts')==1
    page.evaluate("""()=>{
      data.auto=false;
      park.open('more-hide');
      const target=session.questions[0].id;
      const choices=[...document.querySelectorAll('[data-choice]')];
      if(choices.length!==3)throw Error('expected three choices');
      // Leave a wrong answer before the target, regardless of the shuffle.
      const correct=choices.find(b=>b.dataset.choice===target);
      correct.parentNode.append(correct);
      choices.filter(b=>b!==correct)[1].click();
      if($('.peek')?.dataset.choice!==target)throw Error('incorrect hint');
      park.open('scene','backpack');
      $('.main-toy').click();
      const frames=$('.story .tool').getAnimations().flatMap(a=>a.effect.getKeyframes());
      if(!frames.some(f=>f.transform)||!frames.some(f=>f.opacity))throw Error('lost track');
    }""")
    browser.close()
