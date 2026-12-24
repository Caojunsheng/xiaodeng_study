"""Check both lines on the very first tap, including larger type on small screens."""
from park_smoke import local_server, sync_playwright, which

with local_server() as url, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(is_mobile=True,has_touch=True)
    p.goto(url)
    p.tap('[data-play=garden]')
    p.wait_for_selector('.world')
    p.evaluate("data.auto=false")
    failures=[]
    for width,height in [(320,568),(375,667),(360,660),(390,844),(430,932),(568,320),(844,390),(768,1024)]:
        p.set_viewport_size(dict(width=width,height=height))
        for enlarged in [False,True]:
            style=p.add_style_tag(content='.z-caption b{font-size:120%}.z-caption small{font-size:18px}' if enlarged else 'body{}')
            issues=p.evaluate("""()=>{
              const errors=[];
              for(const i of topics[0].items){
                animalPage(i);
                const next=$('[data-friend]'),top=next.getBoundingClientRect().top;
                $('.z-land').click();
                const button=next.getBoundingClientRect(),cap=$('.z-caption'),r=cap.getBoundingClientRect();
                const limit=innerWidth<=760&&$('nav').offsetHeight?$('nav').getBoundingClientRect().top:innerHeight;
                if(button.bottom>limit+1||r.bottom>button.top+1||r.left<0||r.right>innerWidth)
                  errors.push([i.id,'bounds',button.bottom-limit]);
                if(!cap.previousElementSibling.hidden||cap.hidden)errors.push([i.id,'hint']);
                for(const el of cap.querySelectorAll('b,small')){
                  const range=document.createRange();
                  range.selectNodeContents(el);
                  const t=range.getBoundingClientRect();
                  if(!t.width||t.left<r.left||t.right>r.right||t.bottom>r.bottom||t.top<r.top)
                    errors.push([i.id,'text']);
                }
                if(Math.abs(button.top-top)>1)errors.push([i.id,'shift',button.top-top]);
              }
              return errors;
            }""")
            failures.extend(issues)
            print(width,enlarged,len(issues),issues[:3],flush=True)
            style.evaluate('el=>el.remove()')
    browser.close()
    assert not failures, failures[:5]
