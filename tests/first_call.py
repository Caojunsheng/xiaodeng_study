"""First touch, without a prior action, warmup wait or second attempt."""
from park_smoke import local_server, sync_playwright, which

# Branch each gain output to its own analyser so a preceding word cannot pass.
meter = """
window.meters=[];
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
  if(this instanceof AudioBufferSourceNode && dest instanceof GainNode){
    const meter=this.context.createAnalyser();
    meter.fftSize=8192;
    connect.call(dest,meter);
    meters.push({source:this,meter,peak:0});
  }
  return connect.call(this,dest,...args);
};
const samples=new Float32Array(8192);
function measure(){
  for(const m of meters){
    m.meter.getFloatTimeDomainData(samples);
    if(samples.some(x=>Math.abs(x)>.005))m.peak=1;
  }
  requestAnimationFrame(measure);
}
measure();
"""
# Simulate a player that requires a completed touch, with Web Audio unavailable.
strict = """
window.AudioContext=window.webkitAudioContext=undefined;
let allowed=false;
document.addEventListener('pointerdown',()=>allowed=false,true);
document.addEventListener('click',()=>allowed=true,true);
const play=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){
  return allowed?play.call(this):Promise.reject(new DOMException('gesture required','NotAllowedError'));
};
"""
with local_server() as url, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for mode in ['strict','during-word','silent-node','cold','slow','manual','quiet','suspended','after-word','keyboard','mouse','after-action','reenter','offline']:
        p=b.new_page(is_mobile=True,has_touch=True,viewport=dict(width=375,height=667))
        p.set_default_timeout(6000)
        p.add_init_script(strict if mode=='strict' else meter)
        if mode=='slow':
            s=p.context.new_cdp_session(p)
            s.send('Network.enable')
            s.send('Network.emulateNetworkConditions',dict(offline=False,latency=180,downloadThroughput=150000,uploadThroughput=1000000))
        p.goto(url)
        if mode=='manual': p.tap('#audioSwitch')
        if mode=='quiet': p.evaluate('data.quiet=true')
        p.tap('[data-play=garden]')
        p.wait_for_selector('.z-call')
        if mode=='suspended': p.evaluate('context.suspend()')
        if mode in ('during-word','silent-node','after-word'):
            p.wait_for_function('meters.some(m=>m.peak)')
            if mode=='after-word': p.wait_for_function('!opening')
            else: assert p.evaluate('!!opening')
            if mode=='silent-node':
                p.evaluate('()=>{const original=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){this.disconnect();original.apply(this,args)}}')
        if mode=='after-action': p.tap('.z-land')
        if mode=='reenter':
            p.tap('.z-bar .return')
            p.tap('[data-play=garden]')
        if mode=='offline':
            p.wait_for_function("buffers.has('audio/nature/cat.mp3')")
            p.evaluate("async()=>{await buffers.get('audio/nature/cat.mp3')}")
            p.context.set_offline(True)
        if mode=='keyboard': p.press('.z-call','Enter')
        elif mode=='mouse': p.click('.z-call')
        else: p.tap('.z-call')
        if mode in ('strict','silent-node'):
            p.wait_for_function("player.src.endsWith('/cat.mp3') && player.src.includes('/nature/') && player.currentTime>.05")
        else:
            p.wait_for_function('meters.some(m=>m.source===playing && m.peak)')
            assert p.evaluate("""async()=>{
              const clip=await buffers.get('audio/nature/cat.mp3');
              return !!clip && meters.filter(m=>m.source.buffer===clip).length===1 &&
                meters.some(m=>m.source.buffer===clip&&m.peak);
            }"""),mode
            if mode in ('during-word','after-word'):
                p.wait_for_timeout(900)
                assert p.evaluate("meters.length===2 && meters[1].source===playing && player.paused")
        print(mode,'OK',flush=True)
        p.close()
    effects=dict(cat='cat',dog='dog',panda='crunch',lion='roar',monkey='chatter',
                 elephant='trumpet',giraffe='crunch',cow='cow',sheep='sheep',
                 pig='pig',duck='quack',chicken='hen',frog='frog')
    for lesson in [False,True]:
        p=b.new_page(is_mobile=True,has_touch=True,viewport=dict(width=390,height=844))
        p.set_default_timeout(8000)
        p.add_init_script(meter)
        p.goto(url)
        p.tap('[data-play=garden]')
        p.wait_for_selector('.z-call')
        if lesson:
            p.evaluate("start(topics[0].items)")
        seen=set()
        for n in range(24):
            key=p.locator('.z-land').get_attribute('data-subject')
            assert key not in seen
            seen.add(key)
            button='.z-buttons button:nth-child(2)' if lesson else '.z-call'
            if key in effects:
                p.evaluate('meters.length=0')
                p.tap(button)
                p.wait_for_function('meters.some(m=>m.source===playing && m.peak)')
                assert p.evaluate("""async url=>{
                  const clip=await buffers.get(url);
                  return !!clip&&meters.filter(m=>m.source.buffer===clip).length===1&&
                    meters.some(m=>m.source.buffer===clip&&m.peak);
                }""",'audio/nature/'+effects[key]+'.mp3'),key
                print('lesson' if lesson else 'garden',key,'signal OK')
            else:
                assert not p.locator(button).count(),key
            if n<23:
                p.tap('[data-action=next]' if lesson else '[data-friend]')
        p.close()
    b.close()
